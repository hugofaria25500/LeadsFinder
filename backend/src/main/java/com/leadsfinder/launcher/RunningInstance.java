package com.leadsfinder.launcher;

import java.awt.Desktop;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;

/**
 * Browser mode helper. While LeadsFinder runs it writes its port and token to "instance.txt" next to
 * the database. Starting the app a second time then simply re-opens the browser on the running one,
 * instead of starting a second server on the same database file.
 */
public final class RunningInstance {

    private RunningInstance() { }

    private static Path fileFor(Path dbFile) {
        return dbFile.toAbsolutePath().getParent().resolve("instance.txt");
    }

    /** Remembers the running instance (line 1 = port, line 2 = token). */
    public static void write(Path dbFile, int port, String token) throws IOException {
        Files.writeString(fileFor(dbFile), port + "\n" + token + "\n");
    }

    /**
     * Forgets this instance, but only if the file still describes THIS instance (same token). A second copy that
     * failed to start (port already in use) must not delete the file of the healthy server that is running.
     */
    public static void delete(Path dbFile, String ownToken) {
        try {
            Path file = fileFor(dbFile);
            if (!Files.exists(file)) return;
            List<String> lines = Files.readAllLines(file);
            if (lines.size() >= 2 && lines.get(1).trim().equals(ownToken)) Files.deleteIfExists(file);
        } catch (IOException ignored) {
            // nothing useful to do while shutting down
        }
    }

    /** If an instance is already running, opens the browser on it and returns true. */
    public static boolean openExisting(Path dbFile) {
        try {
            List<String> lines = Files.readAllLines(fileFor(dbFile));
            int port = Integer.parseInt(lines.get(0).trim());
            String token = lines.get(1).trim();
            // Only trust the file if that server really answers with that token (it may be a leftover).
            HttpRequest ping = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/health"))
                    .header("X-Api-Token", token).timeout(Duration.ofSeconds(2)).GET().build();
            HttpResponse<Void> answer = HttpClient.newHttpClient().send(ping, HttpResponse.BodyHandlers.discarding());
            if (answer.statusCode() != 200) return false;
            openBrowser(port, token);
            return true;
        } catch (IOException | RuntimeException e) {
            return false; // no file, bad content or nobody listening: start normally
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }

    /** Opens the default browser. The token goes in the #fragment, which browsers never send to servers. */
    public static void openBrowser(int port, String token) {
        URI url = URI.create("http://127.0.0.1:" + port + "/#token=" + token);
        try {
            if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                Desktop.getDesktop().browse(url);
                return;
            }
        } catch (IOException | RuntimeException ignored) {
            // fall through to printing the address
        }
        System.out.println("Open this address in your browser: " + url);
    }
}

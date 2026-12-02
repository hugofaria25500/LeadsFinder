package com.leadsfinder.backup;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

/**
 * Finishes a restore. The running app cannot safely swap its own open database file, so an uploaded
 * backup is first parked as "restore-pending.db"; on the NEXT start this runs BEFORE the database is
 * opened and swaps the files. The previous database is kept as "<name>.before-restore".
 */
public final class RestoreOnStartup {

    public static final String PENDING_NAME = "restore-pending.db";

    private RestoreOnStartup() { }

    public static void applyIfPending(Path dbFile) {
        try {
            Path dir = dbFile.toAbsolutePath().getParent();
            Files.createDirectories(dir); // first run: make sure the data folder exists
            Path pending = dir.resolve(PENDING_NAME);
            if (!Files.exists(pending)) return;

            if (Files.exists(dbFile)) {
                Files.copy(dbFile, dir.resolve(dbFile.getFileName() + ".before-restore"), StandardCopyOption.REPLACE_EXISTING);
            }
            // Leftover journal files belong to the OLD database and must not be applied to the new one.
            Files.deleteIfExists(dir.resolve(dbFile.getFileName() + "-wal"));
            Files.deleteIfExists(dir.resolve(dbFile.getFileName() + "-shm"));
            Files.move(pending, dbFile, StandardCopyOption.REPLACE_EXISTING);
            System.out.println("Restored database from backup (previous one kept as .before-restore)");
        } catch (IOException e) {
            throw new IllegalStateException("Could not apply the pending restore", e);
        }
    }
}

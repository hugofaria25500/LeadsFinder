package com.leadsfinder.launcher;

import com.leadsfinder.config.ApiToken;
import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Browser mode only (leads.open-browser=true): once the server is up, opens the browser on the UI. */
@Component
@ConditionalOnProperty(name = "leads.open-browser", havingValue = "true")
public class BrowserLauncher implements ApplicationRunner {

    private final ApiToken token;
    private final int port;
    private final Path dbFile;

    public BrowserLauncher(ApiToken token, @Value("${server.port}") int port, @Value("${leads.db-path}") String dbPath) {
        this.token = token;
        this.port = port;
        this.dbFile = Path.of(dbPath);
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        RunningInstance.write(dbFile, port, token.value());
        RunningInstance.openBrowser(port, token.value());
    }

    /** Forget this instance when the app stops, so the next start does not find a stale file. */
    @PreDestroy
    void cleanUp() {
        RunningInstance.delete(dbFile, token.value());
    }
}

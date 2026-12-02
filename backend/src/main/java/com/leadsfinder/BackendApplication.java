package com.leadsfinder;

import com.leadsfinder.backup.RestoreOnStartup;
import com.leadsfinder.launcher.RunningInstance;
import java.nio.file.Path;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        Path dbFile = Path.of(System.getenv().getOrDefault("LEADS_DB_PATH", "./data/leadsfinder.db"));

        // Browser mode: if LeadsFinder is already running, just show it again instead of starting a second copy.
        if ("true".equals(System.getenv("LEADS_OPEN_BROWSER")) && RunningInstance.openExisting(dbFile)) {
            return;
        }

        // Before Spring opens the database: apply an uploaded backup if one is waiting (see RestoreOnStartup).
        RestoreOnStartup.applyIfPending(dbFile);

        SpringApplication.run(BackendApplication.class, args);
    }
}

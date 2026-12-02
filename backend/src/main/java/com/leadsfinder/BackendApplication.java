package com.leadsfinder;

import com.leadsfinder.backup.RestoreOnStartup;
import java.nio.file.Path;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        // Before Spring opens the database: apply an uploaded backup if one is waiting (see RestoreOnStartup).
        String dbPath = System.getenv().getOrDefault("LEADS_DB_PATH", "./data/leadsfinder.db");
        RestoreOnStartup.applyIfPending(Path.of(dbPath));

        SpringApplication.run(BackendApplication.class, args);
    }
}

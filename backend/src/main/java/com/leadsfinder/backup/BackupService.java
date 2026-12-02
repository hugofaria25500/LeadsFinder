package com.leadsfinder.backup;

import com.leadsfinder.web.BadRequestException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Arrays;
import java.util.UUID;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.sqlite.SQLiteConfig;

/** Creates database backups and validates/stages uploaded ones. */
@Service
public class BackupService {

    private static final Logger log = LoggerFactory.getLogger(BackupService.class);
    private static final byte[] SQLITE_MAGIC = "SQLite format 3\0".getBytes(StandardCharsets.US_ASCII);

    private final DataSource dataSource;
    private final Flyway flyway;
    private final Path dbFile;

    public BackupService(DataSource dataSource, Flyway flyway, @Value("${leads.db-path}") String dbPath) {
        this.dataSource = dataSource;
        this.flyway = flyway;
        this.dbFile = Path.of(dbPath).toAbsolutePath();
    }

    /** Makes a consistent copy of the live database and returns its bytes. */
    public byte[] createBackup() {
        Path dir = null;
        try {
            // The target path is generated here (never from user input), inside a fresh temp folder.
            dir = Files.createTempDirectory("leadsfinder-backup-");
            Path target = dir.resolve("backup.db");
            try (Connection c = dataSource.getConnection(); Statement s = c.createStatement()) {
                // VACUUM INTO writes a clean, consistent snapshot even while the app is running.
                s.execute("VACUUM INTO '" + target.toString().replace("'", "''") + "'");
            }
            return Files.readAllBytes(target);
        } catch (IOException | SQLException e) {
            throw new IllegalStateException("Backup failed", e);
        } finally {
            deleteQuietly(dir);
        }
    }

    /**
     * Checks an uploaded file really is a LeadsFinder database this version can read, then parks it
     * as restore-pending.db. It is applied on the next start (see RestoreOnStartup).
     */
    public void stageRestore(MultipartFile upload) {
        if (upload.isEmpty()) throw new BadRequestException("Empty file");
        Path dir = dbFile.getParent();
        Path temp = dir.resolve("restore-upload-" + UUID.randomUUID() + ".tmp"); // server-chosen name
        try {
            upload.transferTo(temp);
            validate(temp);
            Files.move(temp, dir.resolve(RestoreOnStartup.PENDING_NAME), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Could not store the backup", e);
        } finally {
            deleteQuietly(temp);
        }
    }

    private void validate(Path file) throws IOException {
        // 1. It must start with the SQLite signature.
        byte[] head = new byte[SQLITE_MAGIC.length];
        try (InputStream in = Files.newInputStream(file)) {
            if (in.readNBytes(head, 0, head.length) != head.length || !Arrays.equals(head, SQLITE_MAGIC)) {
                throw new BadRequestException("Not a valid LeadsFinder backup");
            }
        }
        // 2. Open it read-only: it must be intact and come from this app, and not from a NEWER version
        //    (a newer schema would make this version refuse to start).
        SQLiteConfig config = new SQLiteConfig();
        config.setReadOnly(true);
        try (Connection c = DriverManager.getConnection("jdbc:sqlite:" + file, config.toProperties());
             Statement s = c.createStatement()) {
            try (ResultSet r = s.executeQuery("PRAGMA integrity_check")) {
                if (!r.next() || !"ok".equals(r.getString(1))) throw new BadRequestException("The backup file is damaged");
            }
            try (ResultSet r = s.executeQuery("SELECT MAX(CAST(version AS INTEGER)) FROM flyway_schema_history WHERE success = 1")) {
                int backupVersion = r.next() ? r.getInt(1) : 0;
                if (backupVersion == 0) throw new BadRequestException("Not a valid LeadsFinder backup");
                if (backupVersion > currentSchemaVersion()) {
                    throw new BadRequestException("This backup comes from a newer version of the app");
                }
            }
        } catch (SQLException e) {
            log.warn("Rejected uploaded backup: {}", e.getMessage());
            throw new BadRequestException("Not a valid LeadsFinder backup");
        }
    }

    private int currentSchemaVersion() {
        return Arrays.stream(flyway.info().all())
                .filter(m -> m.getVersion() != null)
                .mapToInt(m -> Integer.parseInt(m.getVersion().getVersion()))
                .max().orElse(0);
    }

    private static void deleteQuietly(Path path) {
        if (path == null) return;
        try {
            if (Files.isDirectory(path)) {
                try (var files = Files.list(path)) {
                    files.forEach(BackupService::deleteQuietly);
                }
            }
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
            // temp files; nothing more to do
        }
    }
}

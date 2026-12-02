package com.leadsfinder.backup;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test-backup.db"})
@AutoConfigureMockMvc
class BackupTest {

    @Autowired MockMvc mvc;

    private static final Path PENDING = Path.of("target", RestoreOnStartup.PENDING_NAME).toAbsolutePath();

    @AfterEach
    void cleanup() throws Exception {
        Files.deleteIfExists(PENDING);
    }

    // ---- CSV ----

    @Test
    void csvCellsAreQuotedAndNeutraliseFormulas() {
        assertEquals("plain", CsvWriter.cell("plain"));
        assertEquals("\"a,b\"", CsvWriter.cell("a,b"));
        assertEquals("\"say \"\"hi\"\"\"", CsvWriter.cell("say \"hi\""));
        assertEquals("'=HYPERLINK(\"http://evil\")".replace("\"", "\"\"").replaceFirst("^", "\"").concat("\""),
                CsvWriter.cell("=HYPERLINK(\"http://evil\")")); // formula neutralised with ' and then quoted
        assertEquals("'+1+1", CsvWriter.cell("+1+1"));
        assertEquals("+351 220 000 000", CsvWriter.cell("+351 220 000 000")); // phone numbers stay readable
        assertEquals("-5", CsvWriter.cell("-5"));
        assertEquals("'@SUM(A1)", CsvWriter.cell("@SUM(A1)"));
        assertEquals("", CsvWriter.cell(null));
        assertEquals("a,\"b,c\"\r\n", CsvWriter.row(List.of("a", "b,c")));
    }

    @Test
    void exportReturnsCsvWithHeader() throws Exception {
        String csv = mvc.perform(get("/api/export/companies.csv").header("X-Api-Token", "test-token"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertTrue(csv.contains("Category,Company,Contact"));
    }

    // ---- backup / restore ----

    private byte[] downloadBackup() throws Exception {
        return mvc.perform(get("/api/backup").header("X-Api-Token", "test-token"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
    }

    @Test
    void backupIsARealSqliteFileThatCanBeStagedForRestore() throws Exception {
        byte[] backup = downloadBackup();
        assertArrayEquals("SQLite format 3\0".getBytes(StandardCharsets.US_ASCII),
                java.util.Arrays.copyOf(backup, 16));

        mvc.perform(multipart("/api/backup/restore").file(new MockMultipartFile("file", "b.db", "application/octet-stream", backup))
                        .header("X-Api-Token", "test-token"))
                .andExpect(status().isOk());
        assertTrue(Files.exists(PENDING), "restore should be parked until the next start");
    }

    @Test
    void garbageUploadsAreRejected() throws Exception {
        byte[] junk = "this is definitely not a database".getBytes(StandardCharsets.UTF_8);
        mvc.perform(multipart("/api/backup/restore").file(new MockMultipartFile("file", "x.db", "application/octet-stream", junk))
                        .header("X-Api-Token", "test-token"))
                .andExpect(status().isBadRequest());
        // empty file
        mvc.perform(multipart("/api/backup/restore").file(new MockMultipartFile("file", "x.db", "application/octet-stream", new byte[0]))
                        .header("X-Api-Token", "test-token"))
                .andExpect(status().isBadRequest());
        assertTrue(Files.notExists(PENDING));
    }

    @Test
    void restoreSwapsTheDatabaseFileOnStartup() throws Exception {
        Path dir = Files.createTempDirectory("restore-test");
        Path db = dir.resolve("app.db");
        Files.writeString(db, "OLD");
        Files.writeString(dir.resolve(RestoreOnStartup.PENDING_NAME), "NEW");

        RestoreOnStartup.applyIfPending(db);

        assertEquals("NEW", Files.readString(db));
        assertEquals("OLD", Files.readString(dir.resolve("app.db.before-restore"))); // old data is kept
        assertTrue(Files.notExists(dir.resolve(RestoreOnStartup.PENDING_NAME)));
    }

    @Test
    void requiresToken() throws Exception {
        mvc.perform(post("/api/backup/restore").contentType(MediaType.MULTIPART_FORM_DATA)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/backup")).andExpect(status().isUnauthorized());
    }
}

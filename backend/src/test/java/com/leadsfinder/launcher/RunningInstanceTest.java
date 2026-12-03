package com.leadsfinder.launcher;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class RunningInstanceTest {

    @TempDir Path dir;

    @Test
    void aFailedSecondCopyDoesNotForgetTheRunningInstance() throws Exception {
        Path db = dir.resolve("leadsfinder.db");
        RunningInstance.write(db, 47821, "token-of-the-running-server");

        // the copy that could not start (port in use) cleans up with ITS OWN token: the file must stay
        RunningInstance.delete(db, "token-of-the-failed-copy");
        assertTrue(Files.exists(dir.resolve("instance.txt")));

        // the real owner shutting down removes it
        RunningInstance.delete(db, "token-of-the-running-server");
        assertFalse(Files.exists(dir.resolve("instance.txt")));
    }

    @Test
    void deletingWhenThereIsNoFileIsHarmless() {
        RunningInstance.delete(dir.resolve("leadsfinder.db"), "anything");
    }
}

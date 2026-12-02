package com.leadsfinder.backup;

import java.util.Map;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Download a backup of all data, or stage an uploaded one for the next start. */
@RestController
@RequestMapping("/api/backup")
public class BackupController {

    private final BackupService service;

    public BackupController(BackupService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<byte[]> download() {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename("leadsfinder-backup.db").build().toString())
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(service.createBackup());
    }

    /** The restore itself happens on the next start of the app. */
    @PostMapping("/restore")
    public Map<String, String> restore(@RequestParam("file") MultipartFile file) {
        service.stageRestore(file);
        return Map.of("status", "STAGED");
    }
}

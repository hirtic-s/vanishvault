package com.vanishvault.controller;

import com.vanishvault.auth.JwtAuthInterceptor;
import com.vanishvault.event.FileEvent;
import com.vanishvault.event.FileEventPublisher;
import com.vanishvault.model.FileMetadata;
import com.vanishvault.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/file")
@RequiredArgsConstructor
public class FileAccessController {

    private final S3Service s3Service;
    private final FileMetadataService fileMetadataService;
    private final FileEventPublisher eventPublisher;
    private final AccessLogService accessLogService;
    private final EncryptionService encryptionService;
    private final BCryptPasswordEncoder passwordEncoder;

    @PostMapping("/{fileId}/verify")
    public ResponseEntity<?> verifyAndAccess(
            @PathVariable String fileId,
            @RequestBody  Map<String, String> body,
            @RequestHeader(value = "X-Forwarded-For", defaultValue = "unknown") String ipAddress
    ) throws Exception {
        String password = body.get("password");
        Optional<FileMetadata> opt = fileMetadataService.findById(fileId);

        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "File not found or already deleted"));
        }

        FileMetadata meta = opt.get();

        // TTL expired
        if (Instant.now().getEpochSecond() > meta.getTtl()) {
            s3Service.delete(meta.getS3Key());
            fileMetadataService.delete(fileId);
            accessLogService.log(fileId, ipAddress, "EXPIRED", false);
            eventPublisher.publish(FileEvent.deleted(fileId, meta.getSenderId(), meta.getSenderEmail(), "Link expired", true));
            return ResponseEntity.status(HttpStatus.GONE)
                    .body(Map.of("error", "This link has expired"));
        }

        // IP lock check
        if (!meta.getAllowedIp().isEmpty() && !meta.getAllowedIp().equals(ipAddress)) {
            accessLogService.log(fileId, ipAddress, "IP_BLOCKED", false);
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Access denied from your IP address"));
        }

        // Download limit check
        if (meta.getMaxDownloads() > 0 && meta.getDownloadCount() >= meta.getMaxDownloads()) {
            s3Service.delete(meta.getS3Key());
            fileMetadataService.delete(fileId);
            accessLogService.log(fileId, ipAddress, "LIMIT_REACHED", false);
            eventPublisher.publish(FileEvent.deleted(fileId, meta.getSenderId(), meta.getSenderEmail(), "Download limit reached", false));
            return ResponseEntity.status(HttpStatus.GONE)
                    .body(Map.of("error", "Download limit reached. File deleted."));
        }

        // Wrong password
        if (!passwordEncoder.matches(password, meta.getHashedPassword())) {
            fileMetadataService.incrementFailCount(fileId);
            int newFail = meta.getFailCount() + 1;
            accessLogService.log(fileId, ipAddress, "WRONG_PASSWORD", false);
            eventPublisher.publish(FileEvent.wrongPassword(fileId, meta.getSenderId(), ipAddress, newFail));

            if (newFail >= 3) {
                s3Service.delete(meta.getS3Key());
                fileMetadataService.delete(fileId);
                eventPublisher.publish(FileEvent.breach(fileId, meta.getSenderId(), meta.getSenderEmail(), ipAddress, newFail));
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Too many failed attempts. File deleted."));
            }

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Wrong password", "attemptsLeft", 3 - newFail));
        }

        // ✅ Correct password — decrypt and serve file
        byte[] encryptedBytes = s3Service.downloadEncrypted(meta.getS3Key());
        SecretKey aesKey = encryptionService.decodeKey(meta.getEncryptionKey());
        byte[] decryptedBytes = encryptionService.decrypt(encryptedBytes, aesKey);

        fileMetadataService.incrementDownloadCount(fileId);
        accessLogService.log(fileId, ipAddress, "FILE_OPENED", true);
        eventPublisher.publish(FileEvent.opened(fileId, meta.getSenderId(), meta.getSenderEmail(), ipAddress));

        // Burn after read — delete immediately after serving
        if (meta.isBurnAfterRead()) {
            s3Service.delete(meta.getS3Key());
            fileMetadataService.delete(fileId);
            eventPublisher.publish(FileEvent.deleted(fileId, meta.getSenderId(), meta.getSenderEmail(), "Burned after read", false));
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + meta.getOriginalFileName() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(decryptedBytes);
    }

    // Revoke link manually
    @DeleteMapping("/{fileId}/revoke")
    public ResponseEntity<?> revokeFile(@PathVariable String fileId,
                                        @RequestAttribute(JwtAuthInterceptor.SENDER_ATTR) String requester) {
        Optional<FileMetadata> opt = fileMetadataService.findById(fileId);
        // Not-yours looks identical to not-found so file ids can't be probed.
        if (opt.isEmpty() || !opt.get().getSenderId().equals(requester))
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "File not found"));

        FileMetadata meta = opt.get();
        s3Service.delete(meta.getS3Key());
        fileMetadataService.delete(fileId);
        eventPublisher.publish(FileEvent.deleted(fileId, meta.getSenderId(), meta.getSenderEmail(), "Manually revoked by sender", false));

        return ResponseEntity.ok(Map.of("message", "File revoked and deleted successfully"));
    }

    // Get access logs for a file
    @GetMapping("/{fileId}/logs")
    public ResponseEntity<?> getAccessLogs(@PathVariable String fileId,
                                           @RequestAttribute(JwtAuthInterceptor.SENDER_ATTR) String requester) {
        Optional<FileMetadata> opt = fileMetadataService.findById(fileId);
        if (opt.isEmpty() || !opt.get().getSenderId().equals(requester))
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "File not found"));
        return ResponseEntity.ok(accessLogService.getLogsForFile(fileId));
    }
}

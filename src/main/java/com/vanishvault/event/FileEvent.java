package com.vanishvault.event;

import java.time.Instant;

/**
 * Lifecycle event for a shared file. Published to Kafka (keyed by fileId so all events
 * for one file stay ordered) and consumed by {@link FileEventHandler}.
 */
public record FileEvent(
        Type type,
        String fileId,
        String senderId,
        String senderEmail,
        String ipAddress,
        String reason,
        int failCount,
        boolean emailAlert,
        Instant timestamp
) {
    public enum Type {
        FILE_UPLOADED,
        FILE_OPENED,
        WRONG_PASSWORD,
        FILE_DELETED,   // expiry, download limit, burn-after-read, manual revoke
        BREACH          // brute-force lockout: file destroyed after too many bad passwords
    }

    public static FileEvent uploaded(String fileId, String senderId) {
        return new FileEvent(Type.FILE_UPLOADED, fileId, senderId, "", "", "", 0, false, Instant.now());
    }

    public static FileEvent opened(String fileId, String senderId, String senderEmail, String ip) {
        return new FileEvent(Type.FILE_OPENED, fileId, senderId, senderEmail, ip, "", 0, true, Instant.now());
    }

    public static FileEvent wrongPassword(String fileId, String senderId, String ip, int failCount) {
        return new FileEvent(Type.WRONG_PASSWORD, fileId, senderId, "", ip, "", failCount, false, Instant.now());
    }

    public static FileEvent deleted(String fileId, String senderId, String senderEmail, String reason, boolean emailAlert) {
        return new FileEvent(Type.FILE_DELETED, fileId, senderId, senderEmail, "", reason, 0, emailAlert, Instant.now());
    }

    public static FileEvent breach(String fileId, String senderId, String senderEmail, String ip, int failCount) {
        return new FileEvent(Type.BREACH, fileId, senderId, senderEmail, ip, "Too many failed attempts", failCount, true, Instant.now());
    }
}

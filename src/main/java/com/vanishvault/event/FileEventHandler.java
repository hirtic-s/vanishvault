package com.vanishvault.event;

import com.vanishvault.service.EmailService;
import com.vanishvault.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/** Turns a {@link FileEvent} into side effects: WebSocket push to the sender and SES email. */
@Slf4j
@Component
@RequiredArgsConstructor
public class FileEventHandler {

    private final NotificationService notificationService;
    private final EmailService emailService;

    public void handle(FileEvent e) {
        switch (e.type()) {
            case FILE_UPLOADED -> log.info("File {} uploaded by {}", e.fileId(), e.senderId());
            case FILE_OPENED -> {
                notificationService.notifyFileOpened(e.senderId(), e.fileId());
                if (e.emailAlert() && hasEmail(e))
                    emailService.sendFileOpenedAlert(e.senderEmail(), e.fileId(), e.ipAddress());
            }
            case WRONG_PASSWORD ->
                notificationService.notifyWrongPassword(e.senderId(), e.fileId(), e.failCount());
            case FILE_DELETED, BREACH -> {
                notificationService.notifyFileDeleted(e.senderId(), e.fileId(), e.reason());
                if (e.emailAlert() && hasEmail(e))
                    emailService.sendFileDeletedAlert(e.senderEmail(), e.fileId(), e.reason());
            }
        }
    }

    private static boolean hasEmail(FileEvent e) {
        return e.senderEmail() != null && !e.senderEmail().isEmpty();
    }
}

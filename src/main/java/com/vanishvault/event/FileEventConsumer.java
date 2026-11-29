package com.vanishvault.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/** Kafka consumer: decouples WebSocket pushes and SES alerts from the upload/download request path. */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true")
public class FileEventConsumer {

    private final FileEventHandler handler;
    private final JsonMapper jsonMapper;

    @KafkaListener(topics = "${app.kafka.topic:vanishvault.file-events}",
                   groupId = "${spring.kafka.consumer.group-id:vanishvault-notifier}")
    public void onEvent(String payload) {
        try {
            handler.handle(jsonMapper.readValue(payload, FileEvent.class));
        } catch (Exception ex) {
            // Malformed or failing event: log and move on rather than blocking the partition.
            log.error("Failed to process file event: {}", payload, ex);
        }
    }
}

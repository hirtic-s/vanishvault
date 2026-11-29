package com.vanishvault.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

/**
 * Entry point for lifecycle events. With app.kafka.enabled=true the event is published to Kafka and
 * a consumer ({@link FileEventConsumer}) does the WebSocket/SES work. Otherwise (or if Kafka is
 * unreachable) it is handled inline so alerts are never silently dropped.
 */
@Slf4j
@Service
public class FileEventPublisher {

    private final KafkaTemplate<String, String> kafkaTemplate; // null when Kafka is disabled
    private final FileEventHandler handler;
    private final JsonMapper jsonMapper;
    private final String topic;

    public FileEventPublisher(ObjectProvider<KafkaTemplate<String, String>> kafkaTemplate,
                              FileEventHandler handler,
                              JsonMapper jsonMapper,
                              @Value("${app.kafka.enabled:false}") boolean kafkaEnabled,
                              @Value("${app.kafka.topic:vanishvault.file-events}") String topic) {
        this.kafkaTemplate = kafkaEnabled ? kafkaTemplate.getIfAvailable() : null;
        this.handler = handler;
        this.jsonMapper = jsonMapper;
        this.topic = topic;
    }

    public void publish(FileEvent event) {
        if (kafkaTemplate == null) {
            handleInline(event);
            return;
        }
        try {
            kafkaTemplate.send(topic, event.fileId(), jsonMapper.writeValueAsString(event))
                    .whenComplete((result, ex) -> {
                        if (ex != null) {
                            log.warn("Kafka publish failed for {} ({}), handling inline", event.type(), ex.toString());
                            handleInline(event);
                        }
                    });
        } catch (Exception ex) {
            log.warn("Kafka publish failed for {} ({}), handling inline", event.type(), ex.toString());
            handleInline(event);
        }
    }

    private void handleInline(FileEvent event) {
        try {
            handler.handle(event);
        } catch (Exception ex) {
            log.error("Inline handling of {} failed", event.type(), ex);
        }
    }
}

package com.vanishvault.event;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.kafka.core.KafkaTemplate;
import tools.jackson.databind.json.JsonMapper;

import java.util.concurrent.CompletableFuture;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class FileEventPublisherTest {

    private final JsonMapper mapper = JsonMapper.builder().build();
    private final FileEventHandler handler = mock(FileEventHandler.class);

    @SuppressWarnings("unchecked")
    private ObjectProvider<KafkaTemplate<String, String>> provider(KafkaTemplate<String, String> t) {
        ObjectProvider<KafkaTemplate<String, String>> p = mock(ObjectProvider.class);
        when(p.getIfAvailable()).thenReturn(t);
        return p;
    }

    @Test
    void kafkaDisabled_handlesInline() {
        var pub = new FileEventPublisher(provider(null), handler, mapper, false, "t");
        var e = FileEvent.uploaded("f1", "u1");
        pub.publish(e);
        verify(handler).handle(e);
    }

    @Test
    @SuppressWarnings("unchecked")
    void kafkaEnabled_publishesJsonKeyedByFileId_andDoesNotHandleInline() throws Exception {
        KafkaTemplate<String, String> template = mock(KafkaTemplate.class);
        when(template.send(anyString(), anyString(), anyString())).thenReturn(new CompletableFuture<>());
        var pub = new FileEventPublisher(provider(template), handler, mapper, true, "topic");
        var e = FileEvent.breach("f1", "u1", "a@b.c", "1.2.3.4", 3);

        pub.publish(e);

        var payload = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(template).send(eq("topic"), eq("f1"), payload.capture());
        assertEquals(e.type(), mapper.readValue(payload.getValue(), FileEvent.class).type());
        verifyNoInteractions(handler);
    }

    @Test
    @SuppressWarnings("unchecked")
    void kafkaFailure_fallsBackToInline() {
        KafkaTemplate<String, String> template = mock(KafkaTemplate.class);
        when(template.send(anyString(), anyString(), anyString()))
                .thenReturn(CompletableFuture.failedFuture(new RuntimeException("broker down")));
        var pub = new FileEventPublisher(provider(template), handler, mapper, true, "topic");
        var e = FileEvent.opened("f1", "u1", "a@b.c", "1.2.3.4");

        pub.publish(e);

        verify(handler).handle(e);
    }
}

package com.vanishvault.auth;

import com.vanishvault.model.FileMetadata;
import com.vanishvault.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.*;
import org.springframework.messaging.converter.JacksonJsonMessageConverter;
import org.springframework.messaging.simp.stomp.*;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.web.client.RestClient;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;
import tools.jackson.databind.json.JsonMapper;

import java.lang.reflect.Type;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "app.jwt.secret=test-secret-test-secret-test-secret-123456",
        "app.kafka.enabled=false"
})
class JwtAuthIntegrationTest {

    @LocalServerPort int port;
    @Autowired JwtService jwtService;
    @Autowired NotificationService notificationService;
    @Autowired JsonMapper json;

    @MockitoBean FileMetadataService fileMetadataService;
    @MockitoBean AccessLogService accessLogService;
    @MockitoBean S3Service s3Service;
    @MockitoBean EmailService emailService;

    private RestClient http() {
        return RestClient.builder().baseUrl("http://localhost:" + port)
                .defaultStatusHandler(s -> true, (req, res) -> {}).build();
    }

    @Test
    void protectedEndpointsRejectMissingAndForgedTokens() {
        assertEquals(401, http().delete().uri("/api/file/x/revoke").retrieve().toBodilessEntity().getStatusCode().value());
        assertEquals(401, http().get().uri("/api/file/x/logs").header("Authorization", "Bearer garbage").retrieve().toBodilessEntity().getStatusCode().value());
        String forged = new JwtService("another-secret-another-secret-123456789", 1).issue("vv-attacker");
        assertEquals(401, http().delete().uri("/api/file/x/revoke").header("Authorization", "Bearer " + forged).retrieve().toBodilessEntity().getStatusCode().value());
    }

    @Test
    void sessionEndpointIssuesVerifiableToken() {
        Map<?, ?> body = http().post().uri("/api/auth/session").retrieve().body(Map.class);
        String sender = (String) body.get("senderId");
        assertEquals(Optional.of(sender), jwtService.verify((String) body.get("token")));
    }

    @Test
    void onlyTheOwnerCanRevoke() {
        var meta = FileMetadata.builder().fileId("f1").senderId("vv-owner").s3Key("k").senderEmail("").build();
        when(fileMetadataService.findById("f1")).thenReturn(Optional.of(meta));

        var other = http().delete().uri("/api/file/f1/revoke").header("Authorization", "Bearer " + jwtService.issue("vv-other")).retrieve().toBodilessEntity();
        assertEquals(404, other.getStatusCode().value());
        verify(fileMetadataService, never()).delete("f1");

        var owner = http().delete().uri("/api/file/f1/revoke").header("Authorization", "Bearer " + jwtService.issue("vv-owner")).retrieve().toBodilessEntity();
        assertEquals(200, owner.getStatusCode().value());
        verify(fileMetadataService).delete("f1");
    }

    private WebSocketStompClient stomp() {
        var c = new WebSocketStompClient(new StandardWebSocketClient());
        c.setMessageConverter(new JacksonJsonMessageConverter());
        return c;
    }

    @Test
    void websocketConnectWithoutTokenIsRejected() {
        var headers = new StompHeaders();
        assertThrows(Exception.class, () ->
                stomp().connectAsync("ws://localhost:" + port + "/ws/websocket", new WebSocketHttpHeaders(), headers,
                        new StompSessionHandlerAdapter() {}).get(5, TimeUnit.SECONDS)
                        .subscribe("/user/queue/alerts", new StompSessionHandlerAdapter() {}));
    }

    @Test
    void alertsReachOnlyTheirOwner() throws Exception {
        BlockingQueue<Map<?, ?>> mine = new LinkedBlockingQueue<>(), theirs = new LinkedBlockingQueue<>();
        subscribeAs("vv-me", mine);
        subscribeAs("vv-them", theirs);
        Thread.sleep(500);

        notificationService.notifyFileOpened("vv-me", "file-1");

        Map<?, ?> got = mine.poll(5, TimeUnit.SECONDS);
        assertNotNull(got);
        assertEquals("FILE_OPENED", got.get("event"));
        assertNull(theirs.poll(1, TimeUnit.SECONDS));
    }

    @Test
    void subscribingToSomeoneElsesDestinationIsRefused() throws Exception {
        var headers = new StompHeaders();
        headers.add("Authorization", "Bearer " + jwtService.issue("vv-me"));
        CompletableFuture<Throwable> error = new CompletableFuture<>();
        var session = stomp().connectAsync("ws://localhost:" + port + "/ws/websocket", new WebSocketHttpHeaders(), headers,
                new StompSessionHandlerAdapter() {
                    @Override public void handleTransportError(StompSession s, Throwable t) { error.complete(t); }
                    @Override public void handleException(StompSession s, StompCommand c, StompHeaders h, byte[] p, Throwable t) { error.complete(t); }
                }).get(5, TimeUnit.SECONDS);
        var closed = new CountDownLatch(1);
        session.subscribe("/user/vv-them/queue/alerts", new StompFrameHandler() {
            public Type getPayloadType(StompHeaders h) { return Map.class; }
            public void handleFrame(StompHeaders h, Object p) {}
        });
        // The server answers a disallowed SUBSCRIBE by closing the session.
        for (int i = 0; i < 50 && session.isConnected(); i++) Thread.sleep(100);
        assertFalse(session.isConnected());
    }

    private void subscribeAs(String sender, BlockingQueue<Map<?, ?>> sink) throws Exception {
        var headers = new StompHeaders();
        headers.add("Authorization", "Bearer " + jwtService.issue(sender));
        var session = stomp().connectAsync("ws://localhost:" + port + "/ws/websocket", new WebSocketHttpHeaders(), headers,
                new StompSessionHandlerAdapter() {}).get(5, TimeUnit.SECONDS);
        session.subscribe("/user/queue/alerts", new StompFrameHandler() {
            public Type getPayloadType(StompHeaders h) { return Map.class; }
            public void handleFrame(StompHeaders h, Object p) { sink.add((Map<?, ?>) p); }
        });
    }
}

package com.vanishvault.auth;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final JwtService jwtService;

    /**
     * VanishVault has no accounts: each browser gets an anonymous identity. The server mints the
     * sender id (clients can no longer choose one) and signs it into a JWT.
     */
    @PostMapping("/session")
    public ResponseEntity<?> newSession() {
        byte[] id = new byte[12];
        RANDOM.nextBytes(id);
        String senderId = "vv-" + HexFormat.of().formatHex(id);
        return ResponseEntity.ok(Map.of("token", jwtService.issue(senderId), "senderId", senderId));
    }
}

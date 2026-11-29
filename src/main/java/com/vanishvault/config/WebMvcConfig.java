package com.vanishvault.config;

import com.vanishvault.auth.JwtAuthInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {

    private final JwtAuthInterceptor jwtAuthInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // Sender-side endpoints need a JWT. Recipients (/verify) stay public: they authenticate with the file password.
        registry.addInterceptor(jwtAuthInterceptor)
                .addPathPatterns("/api/upload", "/api/file/*/revoke", "/api/file/*/logs");
    }
}

package com.caretrack.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.caretrack.backend.entity.UserAccount;
import com.caretrack.backend.repository.UserAccountRepository;

@Configuration
public class AuthAccountInitializer {
    @Bean
    ApplicationRunner initializeAdmin(
            UserAccountRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${caretrack.auth.admin-email}") String email,
            @Value("${caretrack.auth.admin-password}") String password) {
        return args -> {
            if (email == null || email.isBlank() || password == null || password.isBlank()) {
                throw new IllegalStateException(
                    "CARETRACK_ADMIN_EMAIL and CARETRACK_ADMIN_PASSWORD must be configured");
            }

            if (repository.findByEmailIgnoreCase(email).isPresent()) {
                return;
            }

            int nextId = repository.findAll().stream()
                .mapToInt(UserAccount::getId)
                .max()
                .orElse(0) + 1;

            repository.save(new UserAccount(
                nextId,
                "CareTrack Administrator",
                email.trim().toLowerCase(),
                passwordEncoder.encode(password),
                "ADMIN"));
        };
    }
}

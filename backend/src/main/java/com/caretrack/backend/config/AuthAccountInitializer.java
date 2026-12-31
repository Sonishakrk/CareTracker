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
            if (repository.findByEmailIgnoreCase(email).isPresent()) {
                return;
            }

            repository.save(new UserAccount(
                1,
                "CareTrack Administrator",
                email.trim().toLowerCase(),
                passwordEncoder.encode(password),
                "ADMIN"));
        };
    }
}

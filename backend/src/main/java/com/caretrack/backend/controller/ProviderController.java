package com.caretrack.backend.controller;

import com.caretrack.backend.dto.ProviderRequest;
import com.caretrack.backend.dto.ProviderResponse;
import com.caretrack.backend.entity.UserAccount;
import com.caretrack.backend.repository.UserAccountRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/providers")
public class ProviderController {

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;

    public ProviderController(UserAccountRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<ProviderResponse> findAll() {
        return repository.findAll().stream()
                .filter(account -> "PROVIDER".equalsIgnoreCase(account.getRole()))
                .map(account -> new ProviderResponse(
                        account.getId(),
                        account.getFullName(),
                        account.getEmail()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<ProviderResponse> create(@Valid @RequestBody ProviderRequest request) {
        String email = request.email().trim().toLowerCase();
        if (repository.findByEmailIgnoreCase(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        int nextId = repository.findAll().stream()
                .mapToInt(UserAccount::getId)
                .max()
                .orElse(0) + 1;

        UserAccount account = repository.save(new UserAccount(
                nextId,
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                "PROVIDER"));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ProviderResponse(account.getId(), account.getFullName(), account.getEmail()));
    }
}

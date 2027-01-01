package com.caretrack.backend.controller;

import com.caretrack.backend.dto.ProviderRequest;
import com.caretrack.backend.dto.ProviderDepartmentUpdateRequest;
import com.caretrack.backend.dto.ProviderDashboardResponse;
import com.caretrack.backend.dto.ProviderResponse;
import com.caretrack.backend.entity.UserAccount;
import com.caretrack.backend.repository.UserAccountRepository;
import com.caretrack.backend.service.AppointmentService;
import com.caretrack.backend.service.PatientService;
import jakarta.validation.Valid;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/providers")
public class ProviderController {

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AppointmentService appointmentService;
    private final PatientService patientService;

    public ProviderController(
            UserAccountRepository repository,
            PasswordEncoder passwordEncoder,
            AppointmentService appointmentService,
            PatientService patientService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.appointmentService = appointmentService;
        this.patientService = patientService;
    }

    @GetMapping
    public List<ProviderResponse> findAll() {
        return repository.findAll().stream()
                .filter(account -> "PROVIDER".equalsIgnoreCase(account.getRole()))
                .map(account -> new ProviderResponse(
                        account.getId(),
                        displayName(account),
                        account.getEmail(),
                        account.getProfilePicture(),
                        account.getDepartment()))
                .toList();
    }

    @GetMapping("/dashboard")
    public ProviderDashboardResponse dashboard(Authentication authentication) {
        UserAccount account = repository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow();
        var appointments = appointmentService.findByProviderName(account.getFullName());
        var patientIds = appointments.stream()
                .map(appointment -> appointment.patientId())
                .distinct()
                .toList();
        return new ProviderDashboardResponse(
                patientService.findByIds(patientIds),
                appointments);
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
                withDoctorPrefix(request.fullName()),
                email,
                passwordEncoder.encode(request.password()),
                "PROVIDER"));
        account.setDepartment(request.department().trim());
        account = repository.save(account);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ProviderResponse(
                        account.getId(),
                        displayName(account),
                        account.getEmail(),
                        account.getProfilePicture(),
                        account.getDepartment()));
    }

    @PostMapping("/{id}/picture")
    public ResponseEntity<ProviderResponse> uploadPicture(
            @PathVariable Integer id,
            @RequestParam("picture") MultipartFile picture) throws IOException {
        if (picture.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        String contentType = picture.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().build();
        }

        String extension = switch (contentType) {
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };

        Path uploadDirectory = Paths.get("uploads/providers");
        Files.createDirectories(uploadDirectory);
        String filename = UUID.randomUUID() + extension;
        Files.copy(picture.getInputStream(), uploadDirectory.resolve(filename));

        UserAccount account = repository.findById(id).orElseThrow();
        account.setProfilePicture("/uploads/providers/" + filename);
        repository.save(account);

        return ResponseEntity.ok(new ProviderResponse(
                account.getId(),
                displayName(account),
                account.getEmail(),
                account.getProfilePicture(),
                account.getDepartment()));
    }

    @PutMapping("/{id}/department")
    public ResponseEntity<ProviderResponse> updateDepartment(
            @PathVariable Integer id,
            @Valid @RequestBody ProviderDepartmentUpdateRequest request) {
        UserAccount account = repository.findById(id).orElseThrow();
        account.setDepartment(request.department().trim());
        repository.save(account);
        return ResponseEntity.ok(new ProviderResponse(
                account.getId(),
                displayName(account),
                account.getEmail(),
                account.getProfilePicture(),
                account.getDepartment()));
    }

    private String displayName(UserAccount account) {
        return withDoctorPrefix(account.getFullName());
    }

    private String withDoctorPrefix(String fullName) {
        String name = fullName == null ? "" : fullName.trim();
        return name.regionMatches(true, 0, "Dr.", 0, 3) ? name : "Dr. " + name;
    }
}

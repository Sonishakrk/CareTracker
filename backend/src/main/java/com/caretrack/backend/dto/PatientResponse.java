package com.caretrack.backend.dto;

import com.caretrack.backend.model.Gender;
import com.caretrack.backend.model.IntakeStatus;
import java.time.Instant;
import java.time.LocalDate;

public record PatientResponse(
        Long id,
        String firstName,
        String lastName,
        LocalDate dateOfBirth,
        String email,
        String phone,
        Gender gender,
        IntakeStatus intakeStatus,
        Instant createdAt,
        Instant updatedAt
) {
}
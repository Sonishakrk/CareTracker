package com.caretrack.backend.dto;

import java.time.LocalDate;

import com.caretrack.backend.model.Gender;
import com.caretrack.backend.model.IntakeStatus;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

public record PatientRequest (
	@NotBlank @Size(max = 60) String firstName,
    @NotBlank @Size(max = 60) String lastName,
    @NotNull @Past LocalDate dateOfBirth,
    @Email @Size(max = 150) String email,
    @NotBlank @Size(max = 25) String phone,
    Gender gender,
    IntakeStatus intakeStatus
) {
public Gender resolvedGender() {
    return gender != null ? gender : Gender.OTHER;
}

public IntakeStatus resolvedIntakeStatus() {
    return intakeStatus != null ? intakeStatus : IntakeStatus.PENDING;
}
}


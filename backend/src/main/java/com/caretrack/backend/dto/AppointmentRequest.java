package com.caretrack.backend.dto;

import com.caretrack.backend.model.AppointmentStatus;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull Long patientId,
        @NotBlank @Size(max = 100) String providerName,
        @NotNull @FutureOrPresent LocalDateTime appointmentTime,
        @Positive Integer durationMinutes,
        @NotBlank @Size(max = 255) String reason,
        AppointmentStatus status
) {
}
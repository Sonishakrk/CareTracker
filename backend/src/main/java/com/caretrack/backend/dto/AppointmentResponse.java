package com.caretrack.backend.dto;

import com.caretrack.backend.model.AppointmentStatus;
import java.time.Instant;
import java.time.LocalDateTime;

public record AppointmentResponse(
        Long id,
        Long patientId,
        String patientName,
        String providerName,
        LocalDateTime appointmentTime,
        Integer durationMinutes,
        String reason,
        AppointmentStatus status,
        Instant createdAt
) {
}
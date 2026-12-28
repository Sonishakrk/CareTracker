package com.caretrack.backend.dto;

import com.caretrack.backend.model.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public record AppointmentStatusUpdateRequest(
        @NotNull AppointmentStatus status
) {
}
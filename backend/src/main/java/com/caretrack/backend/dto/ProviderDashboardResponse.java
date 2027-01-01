package com.caretrack.backend.dto;

import java.util.List;

public record ProviderDashboardResponse(
        List<PatientResponse> patients,
        List<AppointmentResponse> appointments
) {
}

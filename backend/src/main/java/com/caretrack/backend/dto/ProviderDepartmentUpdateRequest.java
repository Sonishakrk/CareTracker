package com.caretrack.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProviderDepartmentUpdateRequest(
        @NotBlank @Size(max = 100) String department
) {
}

package com.caretrack.backend.dto;

public record ProviderResponse(
        Integer id,
        String fullName,
        String email,
        String profilePicture,
        String department
) {
}

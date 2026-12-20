package com.umtech.dto;

import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
        @Size(max = 150) String fullName,
        @Size(max = 30) String phone,
        @Size(max = 500) String address) {
}

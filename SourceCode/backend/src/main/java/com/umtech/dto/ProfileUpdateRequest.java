package com.umtech.dto;

import jakarta.validation.constraints.Size;

/** Optional profile fields sent when the user signs up or edits the profile. */
public record ProfileUpdateRequest(
        @Size(max = 150) String fullName,
        @Size(max = 30) String phone,
        @Size(max = 500) String address) {
}

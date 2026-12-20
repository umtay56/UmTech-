package com.umtech.security;

import com.umtech.entity.Role;

public record AuthenticatedUser(String firebaseUid, String email, String name, Long userId, Role role) {
    public boolean isRegistered() {
        return userId != null;
    }
}

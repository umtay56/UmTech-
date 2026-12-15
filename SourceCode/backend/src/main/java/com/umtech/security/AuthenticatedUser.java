package com.umtech.security;

import com.umtech.entity.Role;

/**
 * The logged-in user, built from a verified Firebase token.
 * userId and role are null until the user is saved in our database (POST /api/auth/sync).
 */
public record AuthenticatedUser(String firebaseUid, String email, String name, Long userId, Role role) {

    public boolean isRegistered() {
        return userId != null;
    }
}

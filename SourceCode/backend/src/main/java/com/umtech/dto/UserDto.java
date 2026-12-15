package com.umtech.dto;

import com.umtech.entity.Role;
import com.umtech.entity.User;

public record UserDto(Long id, String email, String fullName, String phone, String address, Role role) {

    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getEmail(), u.getFullName(), u.getPhone(), u.getAddress(), u.getRole());
    }
}

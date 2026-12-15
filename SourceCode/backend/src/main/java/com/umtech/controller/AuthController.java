package com.umtech.controller;

import com.umtech.dto.ProfileUpdateRequest;
import com.umtech.dto.UserDto;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    /** Saves / updates the logged-in Firebase user in our users table. */
    @PostMapping("/sync")
    public UserDto sync(@AuthenticationPrincipal AuthenticatedUser user,
                        @Valid @RequestBody(required = false) ProfileUpdateRequest request) {
        return userService.sync(user, request);
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal AuthenticatedUser user) {
        return userService.getCurrent(user);
    }
}

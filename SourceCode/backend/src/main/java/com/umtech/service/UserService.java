package com.umtech.service;

import com.umtech.dto.ProfileUpdateRequest;
import com.umtech.dto.UserDto;
import com.umtech.entity.User;
import com.umtech.exception.BusinessException;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.UserRepository;
import com.umtech.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Called by the frontend right after Firebase login or sign-up.
     * Creates the users row the first time (role CUSTOMER), later only updates the profile.
     */
    @Transactional
    public UserDto sync(AuthenticatedUser auth, ProfileUpdateRequest request) {
        if (auth.email() == null || auth.email().isBlank()) {
            throw new BusinessException("Firebase account has no e-mail address");
        }
        User user = userRepository.findByFirebaseUid(auth.firebaseUid()).orElseGet(() -> {
            User u = new User();
            u.setFirebaseUid(auth.firebaseUid());
            u.setEmail(auth.email());
            u.setFullName(defaultName(auth));
            return u;
        });
        if (request != null) {
            applyProfile(user, request);
        }
        return UserDto.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserDto getCurrent(AuthenticatedUser auth) {
        return userRepository.findByFirebaseUid(auth.firebaseUid())
                .map(UserDto::from)
                .orElseThrow(() -> new ResourceNotFoundException("User profile", auth.email()));
    }

    private static void applyProfile(User user, ProfileUpdateRequest request) {
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }
        if (request.phone() != null) {
            user.setPhone(request.phone().trim());
        }
        if (request.address() != null) {
            user.setAddress(request.address().trim());
        }
    }

    private static String defaultName(AuthenticatedUser auth) {
        if (auth.name() != null && !auth.name().isBlank()) {
            return auth.name();
        }
        return auth.email().substring(0, auth.email().indexOf('@'));
    }
}

package com.umtech.repository;

import com.umtech.entity.Role;
import com.umtech.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByFirebaseUid(String firebaseUid);

    Optional<User> findByEmailIgnoreCase(String email);

    long countByRole(Role role);
}

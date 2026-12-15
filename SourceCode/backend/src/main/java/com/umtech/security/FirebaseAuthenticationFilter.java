package com.umtech.security;

import com.google.firebase.auth.FirebaseToken;
import com.umtech.entity.User;
import com.umtech.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * Runs once per request. Reads "Authorization: Bearer <Firebase ID token>",
 * verifies it, loads the role from the users table and stores the user in the security context.
 * Requests without a valid token stay anonymous; SecurityConfig decides what they may access.
 */
public class FirebaseAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(FirebaseAuthenticationFilter.class);
    private static final String BEARER = "Bearer ";

    private final FirebaseTokenVerifier verifier;
    private final UserRepository userRepository;

    public FirebaseAuthenticationFilter(FirebaseTokenVerifier verifier, UserRepository userRepository) {
        this.verifier = verifier;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith(BEARER) && verifier.isEnabled()) {
            try {
                FirebaseToken token = verifier.verify(header.substring(BEARER.length()).trim());
                authenticate(token, request);
            } catch (Exception ex) {
                log.debug("Rejected Firebase token: {}", ex.getMessage());
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }

    private void authenticate(FirebaseToken token, HttpServletRequest request) {
        Optional<User> dbUser = userRepository.findByFirebaseUid(token.getUid());
        if (dbUser.isPresent() && !dbUser.get().isActive()) {
            return; // disabled accounts stay anonymous
        }
        AuthenticatedUser principal = dbUser
                .map(u -> new AuthenticatedUser(token.getUid(), token.getEmail(), token.getName(), u.getId(), u.getRole()))
                .orElseGet(() -> new AuthenticatedUser(token.getUid(), token.getEmail(), token.getName(), null, null));

        List<GrantedAuthority> authorities = principal.role() == null
                ? List.of()
                : List.of(new SimpleGrantedAuthority("ROLE_" + principal.role().name()));

        var authentication = new UsernamePasswordAuthenticationToken(principal, null, authorities);
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}

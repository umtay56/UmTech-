package com.umtech.security;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.ServiceAccountCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Checks the ID token that the React app gets from Firebase after login.
 * If no service account file is configured, login is disabled and only public endpoints work.
 */
@Component
public class FirebaseTokenVerifier {

    private static final Logger log = LoggerFactory.getLogger(FirebaseTokenVerifier.class);

    private final FirebaseAuth firebaseAuth;

    public FirebaseTokenVerifier(@Value("${firebase.credentials-path:}") String credentialsPath) throws IOException {
        if (credentialsPath == null || credentialsPath.isBlank()) {
            log.warn("firebase.credentials-path is empty: login is disabled, only public endpoints work.");
            this.firebaseAuth = null;
            return;
        }
        if (!Files.isRegularFile(Path.of(credentialsPath))) {
            log.warn("Firebase key file not found at {}: login is disabled, only public endpoints work.",
                    credentialsPath);
            this.firebaseAuth = null;
            return;
        }
        try (InputStream in = new FileInputStream(credentialsPath)) {
            GoogleCredentials credentials = GoogleCredentials.fromStream(in);
            FirebaseOptions.Builder builder = FirebaseOptions.builder().setCredentials(credentials);
            if (credentials instanceof ServiceAccountCredentials serviceAccount) {
                builder.setProjectId(serviceAccount.getProjectId());
            }
            FirebaseOptions options = builder.build();
            FirebaseApp app = FirebaseApp.getApps().isEmpty()
                    ? FirebaseApp.initializeApp(options)
                    : FirebaseApp.getInstance();
            this.firebaseAuth = FirebaseAuth.getInstance(app);
            log.info("Firebase initialized for project {}", options.getProjectId());
        }
    }

    public boolean isEnabled() {
        return firebaseAuth != null;
    }

    /** Returns the verified token, or throws if the token is invalid or expired. */
    public FirebaseToken verify(String idToken) throws FirebaseAuthException {
        if (firebaseAuth == null) {
            throw new IllegalStateException("Firebase is not configured");
        }
        return firebaseAuth.verifyIdToken(idToken);
    }
}

package com.sliit.bookingmodule.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.sliit.bookingmodule.service.GoogleOAuthService;
import com.sliit.bookingmodule.dto.GoogleOAuthRequest;
import com.sliit.bookingmodule.dto.AuthResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Controller for handling Google OAuth authentication flows
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class GoogleOAuthController {

    private static final Logger logger = LoggerFactory.getLogger(GoogleOAuthController.class);
    
    @Autowired
    private GoogleOAuthService googleOAuthService;

    /**
     * Verify Google ID token and exchange for JWT
     * POST /api/auth/google/verify
     * 
     * @param request - Contains Google ID token
     * @return AuthResponse with JWT token and user info
     */
    @PostMapping("/google/verify")
    public ResponseEntity<AuthResponse> verifyGoogleToken(@RequestBody GoogleOAuthRequest request) {
        try {
            logger.info("Verifying Google token");
            
            if (request.getIdToken() == null || request.getIdToken().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(new AuthResponse(false, "ID token is required", null, null));
            }
            
            AuthResponse response = googleOAuthService.verifyGoogleTokenAndCreateUser(request.getIdToken());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            logger.error("Error verifying Google token", e);
            return ResponseEntity.badRequest()
                .body(new AuthResponse(false, "Google authentication failed: " + e.getMessage(), null, null));
        }
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OAuth service is running");
    }
}

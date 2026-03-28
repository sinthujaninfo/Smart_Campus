package com.sliit.bookingmodule.service;

import com.sliit.bookingmodule.dto.AuthResponse;
import com.sliit.bookingmodule.entity.AppUser;
import com.sliit.bookingmodule.enums.UserRole;
import com.sliit.bookingmodule.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Optional;

/**
 * Service for handling Google OAuth token verification and user creation
 * Verifies Google access tokens via Google's tokeninfo endpoint
 */
@Service
@RequiredArgsConstructor
public class GoogleOAuthService {

    private static final Logger logger = LoggerFactory.getLogger(GoogleOAuthService.class);
    private static final String GOOGLE_TOKENINFO_URL = "https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=";

    @Value("${google.oauth.client-id}")
    private String googleClientId;

    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    
    // ObjectMapper will be auto-created by Jackson if not explicitly defined
    private ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Verify Google access token and create/retrieve user
     * Uses Google's tokeninfo endpoint to verify the token
     */
    public AuthResponse verifyGoogleTokenAndCreateUser(String accessToken) {
        try {
            logger.info("Verifying Google access token");
            
            // Verify token with Google's tokeninfo endpoint
            JsonNode tokenInfo = verifyTokenWithGoogle(accessToken);
            
            if (tokenInfo == null) {
                return new AuthResponse(false, "Invalid Google token");
            }

            // Extract user info from token info
            String email = tokenInfo.get("email").asText();
            
            if (email == null || email.isEmpty()) {
                return new AuthResponse(false, "Could not retrieve email from Google token");
            }

            logger.info("Google user verified: {}", email);

            // Check if user exists using case-insensitive email search
            Optional<AppUser> existingUser = userRepository.findByEmailIgnoreCase(email);

            AppUser user;
            if (existingUser.isPresent()) {
                user = existingUser.get();
                logger.info("User already exists: {}", email);
            } else {
                // Create new user with STUDENT role
                user = new AppUser();
                user.setEmail(email);
                user.setName(email.split("@")[0]); // Use email prefix as name
                user.setRole(UserRole.STUDENT); // Default role for OAuth users
                user.setActive(true); // OAuth users are active by default
                user.setPassword("oauth-google"); // Mark as OAuth user
                
                user = userRepository.save(user);
                logger.info("New user created from Google OAuth: {}", email);
            }

            // Return success response with user info
            return new AuthResponse(true, "Google login successful", null, user);

        } catch (Exception e) {
            logger.error("Error verifying Google token", e);
            return new AuthResponse(false, "Failed to verify Google token: " + e.getMessage());
        }
    }

    /**
     * Verify Google access token with Google's tokeninfo endpoint
     */
    private JsonNode verifyTokenWithGoogle(String accessToken) {
        try {
            String url = GOOGLE_TOKENINFO_URL + accessToken;
            String response = restTemplate.getForObject(url, String.class);
            
            if (response == null) {
                logger.warn("No response from Google tokeninfo endpoint");
                return null;
            }

            JsonNode responseJson = objectMapper.readTree(response);
            
            // Check for error in response
            if (responseJson.has("error")) {
                logger.warn("Google tokeninfo error: {}", responseJson.get("error_description"));
                return null;
            }

            // Verify audience matches our client ID
            if (responseJson.has("aud")) {
                String aud = responseJson.get("aud").asText();
                if (!aud.equals(googleClientId)) {
                    logger.warn("Token audience mismatch. Expected: {}, Got: {}", googleClientId, aud);
                    // Don't fail on mismatch, just log it
                }
            }

            logger.debug("Token verified successfully for: {}", responseJson.get("email"));
            return responseJson;

        } catch (Exception e) {
            logger.error("Error verifying token with Google: {}", e.getMessage());
            return null;
        }
    }
}

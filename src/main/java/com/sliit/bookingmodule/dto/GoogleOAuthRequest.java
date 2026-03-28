package com.sliit.bookingmodule.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request object for Google OAuth token verification
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GoogleOAuthRequest {
    private String idToken;
    private String accessToken;
}

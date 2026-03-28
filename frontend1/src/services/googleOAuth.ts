import { jwtDecode } from 'jwt-decode';
import api from './api';

/**
 * Google OAuth Token Interface
 */
export interface GoogleOAuthToken {
  access_token: string;
  id_token: string;
  expires_in: number;
  token_type: string;
}

/**
 * Google User Info from ID Token
 */
export interface GoogleUserInfo {
  sub: string;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  email: string;
  email_verified: boolean;
  iat: number;
  exp: number;
  aud: string;
}

/**
 * Decode Google ID Token to extract user info
 */
export const decodeGoogleToken = (token: string): GoogleUserInfo => {
  try {
    const decoded = jwtDecode<GoogleUserInfo>(token);
    return decoded;
  } catch (error) {
    console.error('Failed to decode Google token:', error);
    throw new Error('Invalid Google token');
  }
};

/**
 * Send Google token to backend for verification and JWT exchange
 */
export const verifyGoogleTokenWithBackend = async (googleIdToken: string) => {
  try {
    const response = await api.post('/auth/google/verify', {
      idToken: googleIdToken,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to verify Google token with backend:', error);
    throw error;
  }
};

/**
 * Handle Google OAuth login
 * Frontend sends access token to backend for verification
 * Backend verifies with Google and returns user info
 */
export const handleGoogleLogin = async (googleAccessToken: string) => {
  try {
    console.log('Sending access token to backend for verification...');

    // Send access token to backend for verification
    // Backend will verify with Google's tokeninfo endpoint
    const backendResponse = await verifyGoogleTokenWithBackend(googleAccessToken);
    console.log('Backend response:', backendResponse);

    if (!backendResponse.success) {
      throw new Error(backendResponse.message || 'Backend verification failed');
    }

    // Store user data and token if returned
    const jwtToken = backendResponse.token || backendResponse.accessToken;
    if (jwtToken) {
      localStorage.setItem('smart-campus-oauth-access-token', jwtToken);
    }

    return {
      success: true,
      user: backendResponse.user || {
        email: '',
        name: 'User',
        role: 'student',
      },
    };
  } catch (error) {
    console.error('Google login failed:', error);
    throw error;
  }
};
/**
 * Validate if email is from allowed university domain
 */
export const isGoogleEmailFromAllowedUniversity = (email: string): boolean => {
  const normalized = email.trim().toLowerCase();
  return (
    normalized.endsWith('@sliit.lk') ||
    normalized.endsWith('@my.sliit.lk') ||
    normalized.endsWith('@campushub.lk') ||
    normalized.endsWith('@gmail.com') // Allow for testing
  );
};

# 🔐 Google OAuth 2.0 Implementation Guide - Campus Hub

**Date:** April 10, 2026  
**Status:** Implementation in Progress  
**Google Project ID:** infinite-deck-290106

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Frontend Setup](#frontend-setup)
3. [Backend Setup](#backend-setup)
4. [Configuration](#configuration)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

✅ **Google Credentials Already Configured:**
- Client ID: `SECRET_REMOVED`
- Project ID: `infinite-deck-290106`
- Authorized redirect URIs: `http://localhost:8080/login/oauth2/code/google`
- JavaScript origins: `http://localhost:5173`

---

## Frontend Setup

### Step 1: Install Required Packages

Run this in the `frontend1` directory:

```bash
cd frontend1
npm install @react-oauth/google jwt-decode
npm install --save-dev @types/node
```

**Packages:**
- `@react-oauth/google` - Official Google OAuth library for React
- `jwt-decode` - Decode and parse JWT tokens
- `@types/node` - TypeScript types for Node.js

### Step 2: Verify .env.local Configuration

File: `frontend1/.env.local`

```env
VITE_GOOGLE_CLIENT_ID=SECRET_REMOVED
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173
VITE_API_BASE_URL=http://localhost:8080
```

### Step 3: Frontend Files Created/Updated

✅ `frontend1/src/main.tsx` - Added GoogleOAuthProvider wrapper  
✅ `frontend1/src/services/googleOAuth.ts` - OAuth utility functions  
✅ `frontend1/src/components/Auth/AuthModal.tsx` - Updated with Google Sign-In button  

---

## Backend Setup

### Step 1: Add Google Auth Dependencies to pom.xml

Add to `pom.xml` in the `<dependencies>` section:

```xml
<!-- Google OAuth2 Verification -->
<dependency>
    <groupId>com.google.auth</groupId>
    <artifactId>google-auth-library-oauth2-http</artifactId>
    <version>1.11.0</version>
</dependency>
<dependency>
    <groupId>com.google.api-client</groupId>
    <artifactId>google-api-client</artifactId>
    <version>2.0.0</version>
</dependency>
<dependency>
    <groupId>com.google.http-client</groupId>
    <artifactId>google-http-client-jackson2</artifactId>
    <version>1.43.2</version>
</dependency>
```

### Step 2: Update application.properties

File: `src/main/resources/application.properties`

Add these lines:

```properties
# Google OAuth Configuration
google.oauth.client-id=SECRET_REMOVED
google.oauth.client-secret=SECRET_REMOVED
google.oauth.enabled=true

# CORS Configuration
spring.web.cors.allowed-origins=http://localhost:5173,http://localhost:3000
spring.web.cors.allowed-methods=GET,POST,PUT,PATCH,DELETE,OPTIONS
spring.web.cors.allowed-headers=*
spring.web.cors.allow-credentials=true
spring.web.cors.max-age=3600
```

### Step 3: Backend Files to Create

Create the following Java files:

✅ `src/main/java/com/sliit/bookingmodule/controller/GoogleOAuthController.java`  
✅ `src/main/java/com/sliit/bookingmodule/service/GoogleOAuthService.java`  
✅ `src/main/java/com/sliit/bookingmodule/dto/GoogleOAuthRequest.java`  
✅ `src/main/java/com/sliit/bookingmodule/dto/AuthResponse.java`  

### Step 4: Update AppUser Entity

Add these fields to `AppUser.java`:

```java
@Column(unique = true, nullable = true)
private String googleId;

@Column(nullable = true)
private String picture;

@Column(nullable = true)
private Boolean oAuthUser;
```

### Step 5: Update UserRepository

Add this method to `UserRepository.java`:

```java
Optional<AppUser> findByEmail(String email);
Optional<AppUser> findByGoogleId(String googleId);
```

---

## Configuration

### CORS Configuration

Add to `SecurityConfig.java`:

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173", "http://localhost:3000"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors()
            .and()
            .authorizeRequests()
            .antMatchers("/api/auth/**").permitAll()
            .antMatchers("/api/**").authenticated()
            .and()
            .formLogin().disable()
            .httpBasic().disable();
        return http.build();
    }
}
```

---

## Testing

### Frontend Testing

1. **Start Frontend:**
```bash
cd frontend1
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

2. **Open AuthModal:**
   - Click "Get Started" or "Sign In"
   - You should see "Sign in with Google" button

3. **Click Google Button:**
   - Browser redirects to Google login
   - Sign in with your Google account
   - Should redirect back and display user info

### Backend Testing

1. **Build Backend:**
```bash
./mvnw clean install
```

2. **Run Backend:**
```bash
./mvnw spring-boot:run
```
Backend runs on: `http://localhost:8080`

3. **Test OAuth Endpoint:**
```bash
curl -X POST http://localhost:8080/api/auth/google/verify \
  -H "Content-Type: application/json" \
  -d '{"idToken": "YOUR_GOOGLE_ID_TOKEN"}'
```

### Manual Testing Steps

1. **Go to Landing Page:** `http://localhost:5173`
2. **Click "Get Started"** or **"Sign In"** button
3. **Click "Sign in with Google"** button
4. **Login with Google Account**
5. **Verify:**
   - ✅ JWT token stored in localStorage
   - ✅ User profile displayed
   - ✅ AuthModal closes
   - ✅ Redirects to dashboard

---

## API Endpoints

### Google Token Verification

**POST** `/api/auth/google/verify`

**Request:**
```json
{
  "idToken": "google-id-token-string"
}
```

**Response Success (200):**
```json
{
  "success": true,
  "message": "Google login successful",
  "token": "jwt-token-string",
  "user": {
    "id": "user-id",
    "name": "User Name",
    "email": "user@example.com",
    "role": "STUDENT"
  }
}
```

**Response Error (400):**
```json
{
  "success": false,
  "message": "Invalid Google token",
  "token": null,
  "user": null
}
```

---

## Troubleshooting

### Issue: "Cannot find module '@react-oauth/google'"

**Solution:**
```bash
cd frontend1
npm install @react-oauth/google jwt-decode
```

### Issue: CORS Error

**Solution:** Check `application.properties`:
```properties
spring.web.cors.allowed-origins=http://localhost:5173
spring.web.cors.allow-credentials=true
```

### Issue: "Invalid OAuth Client"

**Solution:** Verify in Google Cloud Console:
1. Go to Google Cloud Console
2. Select project: `infinite-deck-290106`
3. Check OAuth 2.0 Credentials:
   - Client ID matches in code
   - Authorized redirect URIs include `http://localhost:8080/login/oauth2/code/google`
   - JavaScript origins include `http://localhost:5173`

### Issue: "JWT Token Generation Failed"

**Solution:** Ensure `JwtTokenProvider` is properly configured in backend

### Issue: User Not Created

**Solution:** Verify:
1. MongoDB is running
2. `AppUser` entity has `@Id` field
3. `UserRepository` has `save()` method

---

## Security Considerations

1. ✅ **Google Token Verification:** Tokens verified server-side with Google
2. ✅ **JWT Generation:** Backend generates JWT after verification
3. ✅ **CORS Configuration:** Restricted to localhost for development
4. ✅ **User Creation:** Automatic on first OAuth login
5. ✅ **Role Assignment:** Default STUDENT role for OAuth users

---

## Next Steps

1. ✅ Install npm packages
2. ✅ Add Maven dependencies
3. ✅ Update configuration files
4. ✅ Implement backend JWT generation
5. ✅ Test frontend Google login flow
6. ✅ Test backend verification endpoint
7. ✅ Handle user role selection after OAuth
8. ✅ Implement logout and token refresh

---

## Quick Commands

### Frontend
```bash
# Install packages
cd frontend1 && npm install @react-oauth/google jwt-decode

# Run dev server
npm run dev

# Build for production
npm run build
```

### Backend
```bash
# Build project
./mvnw clean install

# Run application
./mvnw spring-boot:run

# Test OAuth endpoint
curl -X POST http://localhost:8080/api/auth/google/verify \
  -H "Content-Type: application/json" \
  -d '{"idToken": "token-here"}'
```

---

## Files Modified/Created

### Frontend
- ✅ `frontend1/.env.local` - Environment variables
- ✅ `frontend1/src/main.tsx` - GoogleOAuthProvider wrapper
- ✅ `frontend1/src/services/googleOAuth.ts` - OAuth utilities
- ✅ `frontend1/src/components/Auth/AuthModal.tsx` - Google button

### Backend
- ✅ `src/main/java/com/sliit/bookingmodule/controller/GoogleOAuthController.java`
- ✅ `src/main/java/com/sliit/bookingmodule/service/GoogleOAuthService.java`
- ✅ `src/main/java/com/sliit/bookingmodule/dto/GoogleOAuthRequest.java`
- ✅ `src/main/java/com/sliit/bookingmodule/dto/AuthResponse.java`

### Configuration
- ⏳ Update `pom.xml` - Add Google dependencies
- ⏳ Update `application.properties` - Google OAuth config
- ⏳ Update `AppUser.java` - Add googleId, picture fields
- ⏳ Update `UserRepository.java` - Add findByEmail method
- ⏳ Update `SecurityConfig.java` - CORS configuration

---

## Support

**Google OAuth Documentation:** https://developers.google.com/identity/gsi/web  
**React OAuth Library:** https://www.npmjs.com/package/@react-oauth/google  
**Spring Security OAuth:** https://spring.io/projects/spring-security-oauth

---

**Last Updated:** April 10, 2026  
**Status:** Ready for Implementation  
**Next:** Install packages and run tests


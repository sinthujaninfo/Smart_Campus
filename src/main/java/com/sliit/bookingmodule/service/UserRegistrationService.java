package com.sliit.bookingmodule.service;

import com.sliit.bookingmodule.dto.RegisterUserRequest;
import com.sliit.bookingmodule.dto.RegisterUserResponse;
import com.sliit.bookingmodule.dto.LoginRequest;
import com.sliit.bookingmodule.dto.LoginResponse;
import com.sliit.bookingmodule.dto.PendingUserResponse;
import com.sliit.bookingmodule.dto.UserAdminResponse;
import com.sliit.bookingmodule.dto.PasswordResetRequest;
import com.sliit.bookingmodule.dto.PasswordResetSendOtpRequest;
import com.sliit.bookingmodule.dto.PasswordResetSendOtpResponse;
import com.sliit.bookingmodule.dto.PasswordResetVerifyOtpRequest;
import com.sliit.bookingmodule.entity.AppUser;
import com.sliit.bookingmodule.entity.PasswordResetOtp;
import com.sliit.bookingmodule.enums.UserRole;
import com.sliit.bookingmodule.repository.PasswordResetOtpRepository;
import com.sliit.bookingmodule.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class UserRegistrationService {

    private static final Pattern WHATSAPP_PATTERN = Pattern.compile("^\\+?[0-9]{9,15}$");
    private static final String WHATSAPP_API_BASE = "https://whatsapp-production-1e4f.up.railway.app";

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public UserRegistrationService(UserRepository userRepository, PasswordResetOtpRepository passwordResetOtpRepository) {
        this.userRepository = userRepository;
        this.passwordResetOtpRepository = passwordResetOtpRepository;
    }

    public RegisterUserResponse register(RegisterUserRequest request) {
        String name = safeTrim(request.name());
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        String password = safeTrim(request.password());
        String roleValue = safeTrim(request.role()).toUpperCase(Locale.ROOT);
        String university = safeTrim(request.university());
        String whatsapp = safeTrim(request.whatsappNumber());

        if (name.isEmpty() || email.isEmpty() || password.isEmpty() || roleValue.isEmpty() || university.isEmpty() || whatsapp.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All fields are required");
        }
        if (!isAllowedUniversityEmail(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a valid university email");
        }
        if (!WHATSAPP_PATTERN.matcher(whatsapp).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid WhatsApp number");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        UserRole role;
        try {
            role = UserRole.valueOf(roleValue);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role");
        }

        LocalDateTime now = LocalDateTime.now();
        AppUser user = new AppUser();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(password);
        user.setRole(role);
        user.setUniversity(university);
        user.setWhatsappNumber(whatsapp);
        user.setActive(false);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        AppUser saved = userRepository.save(user);
        return new RegisterUserResponse(
                saved.getId(),
                saved.getName(),
                saved.getEmail(),
                saved.getRole().name().toLowerCase(Locale.ROOT),
                saved.getUniversity(),
                saved.getWhatsappNumber()
        );
    }

    public LoginResponse login(LoginRequest request) {
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        String password = safeTrim(request.password());
        if (email.isEmpty() || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
        }

        AppUser user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!password.equals(user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Your account is pending administrator approval");
        }

        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name().toLowerCase(Locale.ROOT),
                user.getUniversity(),
                user.getWhatsappNumber(),
                user.isActive()
        );
    }

    public List<PendingUserResponse> getPendingUsers() {
        return userRepository.findByActiveFalse().stream()
                .map(user -> new PendingUserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole().name(),
                        user.getUniversity(),
                        user.getWhatsappNumber()
                ))
                .toList();
    }

    public LoginResponse approveUser(String userId) {
        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setActive(true);
        user.setUpdatedAt(LocalDateTime.now());
        AppUser saved = userRepository.save(user);
        return new LoginResponse(
                saved.getId(),
                saved.getName(),
                saved.getEmail(),
                saved.getRole().name().toLowerCase(Locale.ROOT),
                saved.getUniversity(),
                saved.getWhatsappNumber(),
                saved.isActive()
        );
    }

    public List<UserAdminResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toAdminResponse)
                .toList();
    }

    public UserAdminResponse createUserByAdmin(RegisterUserRequest request) {
        String name = safeTrim(request.name());
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        String password = safeTrim(request.password());
        String roleValue = safeTrim(request.role()).toUpperCase(Locale.ROOT);
        String university = safeTrim(request.university());
        String whatsapp = safeTrim(request.whatsappNumber());

        validateUserFields(name, email, password, roleValue, university, whatsapp, null);
        UserRole role = parseRole(roleValue);

        LocalDateTime now = LocalDateTime.now();
        AppUser user = new AppUser();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(password);
        user.setRole(role);
        user.setUniversity(university);
        user.setWhatsappNumber(whatsapp);
        user.setActive(true);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        return toAdminResponse(userRepository.save(user));
    }

    public UserAdminResponse updateUserByAdmin(String userId, RegisterUserRequest request) {
        AppUser existing = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String name = safeTrim(request.name());
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        String password = safeTrim(request.password());
        String roleValue = safeTrim(request.role()).toUpperCase(Locale.ROOT);
        String university = safeTrim(request.university());
        String whatsapp = safeTrim(request.whatsappNumber());

        validateUserFields(name, email, password, roleValue, university, whatsapp, userId);
        UserRole role = parseRole(roleValue);

        existing.setName(name);
        existing.setEmail(email);
        existing.setPassword(password);
        existing.setRole(role);
        existing.setUniversity(university);
        existing.setWhatsappNumber(whatsapp);
        existing.setUpdatedAt(LocalDateTime.now());
        return toAdminResponse(userRepository.save(existing));
    }

    public UserAdminResponse suspendUser(String userId) {
        AppUser existing = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        existing.setActive(false);
        existing.setUpdatedAt(LocalDateTime.now());
        return toAdminResponse(userRepository.save(existing));
    }

    public UserAdminResponse activateUser(String userId) {
        AppUser existing = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        existing.setActive(true);
        existing.setUpdatedAt(LocalDateTime.now());
        return toAdminResponse(userRepository.save(existing));
    }

    public void deleteUser(String userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        userRepository.deleteById(userId);
    }

    public PasswordResetSendOtpResponse sendPasswordResetOtp(PasswordResetSendOtpRequest request) {
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        if (email.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }

        AppUser user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found for this email"));
        String phone = normalizePhone(user.getWhatsappNumber());
        if (phone.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User does not have a valid WhatsApp number");
        }

        callWhatsappApi("/send-otp", Map.of("phone", phone));

        PasswordResetOtp otp = new PasswordResetOtp();
        otp.setEmail(email);
        otp.setPhone(phone);
        otp.setVerified(false);
        otp.setUsed(false);
        otp.setCreatedAt(LocalDateTime.now());
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        passwordResetOtpRepository.save(otp);

        return new PasswordResetSendOtpResponse("OTP sent to registered WhatsApp number", maskPhone(phone));
    }

    public void verifyPasswordResetOtp(PasswordResetVerifyOtpRequest request) {
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        String otpCode = safeTrim(request.otp());
        if (email.isEmpty() || otpCode.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and OTP are required");
        }

        PasswordResetOtp latest = passwordResetOtpRepository.findTopByEmailOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not requested"));
        if (latest.isUsed() || latest.getExpiresAt() == null || latest.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP expired, please request again");
        }

        callWhatsappApi("/verify-otp", Map.of("phone", latest.getPhone(), "otp", otpCode));
        latest.setOtp(otpCode);
        latest.setVerified(true);
        latest.setVerifiedAt(LocalDateTime.now());
        passwordResetOtpRepository.save(latest);
    }

    public void resetPasswordByPhone(PasswordResetRequest request) {
        String email = safeTrim(request.email()).toLowerCase(Locale.ROOT);
        String otpCode = safeTrim(request.otp());
        String newPassword = safeTrim(request.newPassword());
        if (email.isEmpty() || otpCode.isEmpty() || newPassword.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email, OTP and valid new password are required");
        }

        PasswordResetOtp latest = passwordResetOtpRepository.findTopByEmailOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not requested"));
        if (!latest.isVerified() || latest.isUsed() || latest.getExpiresAt() == null || latest.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not verified or expired");
        }
        if (!Objects.equals(safeTrim(latest.getOtp()), otpCode)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP");
        }

        AppUser user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found for this email"));
        user.setPassword(newPassword);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);

        latest.setUsed(true);
        passwordResetOtpRepository.save(latest);
    }

    private void validateUserFields(
            String name,
            String email,
            String password,
            String roleValue,
            String university,
            String whatsapp,
            String currentUserId
    ) {
        if (name.isEmpty() || email.isEmpty() || password.isEmpty() || roleValue.isEmpty() || university.isEmpty() || whatsapp.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All fields are required");
        }
        if (!isAllowedUniversityEmail(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a valid university email");
        }
        if (!WHATSAPP_PATTERN.matcher(whatsapp).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid WhatsApp number");
        }
        userRepository.findByEmailIgnoreCase(email).ifPresent(existing -> {
            if (currentUserId == null || !existing.getId().equals(currentUserId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
            }
        });
    }

    private UserRole parseRole(String roleValue) {
        try {
            return UserRole.valueOf(roleValue);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role");
        }
    }

    private UserAdminResponse toAdminResponse(AppUser user) {
        return new UserAdminResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getUniversity(),
                user.getWhatsappNumber(),
                user.isActive()
        );
    }

    private boolean isAllowedUniversityEmail(String email) {
        return email.endsWith("@my.sliit.lk")
                || email.endsWith("@northernuni.lk")
                || email.endsWith(".edu")
                || email.contains(".ac.");
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }

    private String normalizePhone(String phone) {
        String digits = safeTrim(phone).replaceAll("[^0-9]", "");
        if (digits.startsWith("0") && digits.length() >= 10) {
            return "94" + digits.substring(1);
        }
        if (digits.startsWith("94")) {
            return digits;
        }
        return digits;
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) return "****";
        return "****" + phone.substring(Math.max(phone.length() - 4, 0));
    }

    private void callWhatsappApi(String path, Map<String, String> payload) {
        try {
            String body = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(WHATSAPP_API_BASE + path))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "WhatsApp OTP service failed");
            }
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to reach WhatsApp OTP service");
        }
    }
}

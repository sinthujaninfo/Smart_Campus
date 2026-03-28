package com.sliit.bookingmodule.controller;

import com.sliit.bookingmodule.dto.TechnicianDto;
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
import com.sliit.bookingmodule.service.UserDirectoryService;
import com.sliit.bookingmodule.service.UserRegistrationService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserDirectoryService userDirectoryService;
    private final UserRegistrationService userRegistrationService;

    public UserController(UserDirectoryService userDirectoryService, UserRegistrationService userRegistrationService) {
        this.userDirectoryService = userDirectoryService;
        this.userRegistrationService = userRegistrationService;
    }

    @GetMapping("/technicians")
    public List<TechnicianDto> getTechnicians() {
        return userDirectoryService.getTechnicians();
    }

    @PostMapping("/register")
    public RegisterUserResponse register(@RequestBody RegisterUserRequest request) {
        return userRegistrationService.register(request);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return userRegistrationService.login(request);
    }

    @PostMapping("/password-reset")
    public void resetPassword(@RequestBody PasswordResetRequest request) {
        userRegistrationService.resetPasswordByPhone(request);
    }

    @PostMapping("/password-reset/send-otp")
    public PasswordResetSendOtpResponse sendPasswordResetOtp(@RequestBody PasswordResetSendOtpRequest request) {
        return userRegistrationService.sendPasswordResetOtp(request);
    }

    @PostMapping("/password-reset/verify-otp")
    public void verifyPasswordResetOtp(@RequestBody PasswordResetVerifyOtpRequest request) {
        userRegistrationService.verifyPasswordResetOtp(request);
    }

    @GetMapping("/pending")
    public List<PendingUserResponse> getPendingUsers() {
        return userRegistrationService.getPendingUsers();
    }

    @PatchMapping("/{id}/approve")
    public LoginResponse approveUser(@PathVariable("id") String userId) {
        return userRegistrationService.approveUser(userId);
    }

    @GetMapping
    public List<UserAdminResponse> getAllUsers() {
        return userRegistrationService.getAllUsers();
    }

    @PostMapping
    public UserAdminResponse createUser(@RequestBody RegisterUserRequest request) {
        return userRegistrationService.createUserByAdmin(request);
    }

    @PutMapping("/{id}")
    public UserAdminResponse updateUser(@PathVariable("id") String userId, @RequestBody RegisterUserRequest request) {
        return userRegistrationService.updateUserByAdmin(userId, request);
    }

    @PatchMapping("/{id}/suspend")
    public UserAdminResponse suspendUser(@PathVariable("id") String userId) {
        return userRegistrationService.suspendUser(userId);
    }

    @PatchMapping("/{id}/activate")
    public UserAdminResponse activateUser(@PathVariable("id") String userId) {
        return userRegistrationService.activateUser(userId);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable("id") String userId) {
        userRegistrationService.deleteUser(userId);
    }
}


package com.sliit.bookingmodule.dto;

public record PasswordResetRequest(
        String email,
        String otp,
        String newPassword
) {
}

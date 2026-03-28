package com.sliit.bookingmodule.dto;

public record PasswordResetVerifyOtpRequest(
        String email,
        String otp
) {
}

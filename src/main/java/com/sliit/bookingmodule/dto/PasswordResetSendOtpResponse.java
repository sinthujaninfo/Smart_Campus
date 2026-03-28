package com.sliit.bookingmodule.dto;

public record PasswordResetSendOtpResponse(
        String message,
        String phone
) {
}

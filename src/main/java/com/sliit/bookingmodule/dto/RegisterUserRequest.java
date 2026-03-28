package com.sliit.bookingmodule.dto;

public record RegisterUserRequest(
        String name,
        String email,
        String password,
        String role,
        String university,
        String whatsappNumber
) {
}

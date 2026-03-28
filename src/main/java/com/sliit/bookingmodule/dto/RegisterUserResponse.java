package com.sliit.bookingmodule.dto;

public record RegisterUserResponse(
        String id,
        String name,
        String email,
        String role,
        String university,
        String whatsappNumber
) {
}

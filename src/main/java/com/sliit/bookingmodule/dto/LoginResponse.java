package com.sliit.bookingmodule.dto;

public record LoginResponse(
        String id,
        String name,
        String email,
        String role,
        String university,
        String whatsappNumber,
        boolean active
) {
}

package com.sliit.bookingmodule.dto;

public record UserAdminResponse(
        String id,
        String name,
        String email,
        String role,
        String university,
        String whatsappNumber,
        boolean active
) {
}

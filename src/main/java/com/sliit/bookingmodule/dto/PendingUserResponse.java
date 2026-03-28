package com.sliit.bookingmodule.dto;

public record PendingUserResponse(
        String id,
        String name,
        String email,
        String role,
        String university,
        String whatsappNumber
) {
}

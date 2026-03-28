package com.sliit.bookingmodule.dto;

public record LoginRequest(
        String email,
        String password
) {
}

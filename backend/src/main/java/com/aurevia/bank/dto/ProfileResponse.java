package com.aurevia.bank.dto;

import com.aurevia.bank.entity.BankUser;

import java.time.Instant;

public record ProfileResponse(Long id, String fullName, String email, String phone, String role, Instant createdAt) {
    public static ProfileResponse from(BankUser user) {
        return new ProfileResponse(user.getId(), user.getFullName(), user.getEmail(),
                user.getPhone(), user.getRole().name(), user.getCreatedAt());
    }
}

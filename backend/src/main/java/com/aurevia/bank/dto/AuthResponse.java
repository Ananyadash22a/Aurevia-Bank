package com.aurevia.bank.dto;

import com.aurevia.bank.entity.BankUser;

public record AuthResponse(String token, String tokenType, ProfileResponse user) {
    public static AuthResponse of(String token, BankUser user) {
        return new AuthResponse(token, "Bearer", ProfileResponse.from(user));
    }
}

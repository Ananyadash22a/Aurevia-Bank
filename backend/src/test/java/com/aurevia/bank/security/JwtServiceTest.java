package com.aurevia.bank.security;

import com.aurevia.bank.entity.BankUser;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private static final String SECRET = "a-test-secret-that-is-long-enough-to-sign-tokens";

    @Test
    void generatedTokenResolvesToItsCustomerAndIsValid() {
        JwtService jwtService = new JwtService(SECRET, 60_000);
        BankUser customer = new BankUser("Test Customer", "customer@example.com",
                "+919876543210", "encoded-password");

        String token = jwtService.generateToken(customer);

        assertEquals("customer@example.com", jwtService.extractUsername(token));
        assertTrue(jwtService.isValid(token, customer));
    }

    @Test
    void rejectsShortSecretsAndNonPositiveExpiration() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("too-short", 60_000));
        assertThrows(IllegalArgumentException.class, () -> new JwtService(SECRET, 0));
    }
}

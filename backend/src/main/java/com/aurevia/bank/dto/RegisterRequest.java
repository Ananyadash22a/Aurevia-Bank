package com.aurevia.bank.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 120) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Pattern(regexp = "^[+()0-9\\s-]{7,30}$", message = "Enter a valid phone number") String phone,
        @NotBlank @Size(min = 8, max = 72) String password
) {
}

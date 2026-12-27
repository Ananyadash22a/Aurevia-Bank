package com.aurevia.bank.dto;

import com.aurevia.bank.entity.AccountType;
import jakarta.validation.constraints.NotNull;

public record CreateAccountRequest(@NotNull AccountType accountType) {
}

package com.aurevia.bank.dto;

import com.aurevia.bank.entity.BankAccount;

import java.math.BigDecimal;
import java.time.Instant;

public record AccountResponse(Long id, String accountNumber, String accountType, BigDecimal balance,
                              String status, Instant createdAt) {
    public static AccountResponse from(BankAccount account) {
        return new AccountResponse(account.getId(), account.getAccountNumber(), account.getAccountType().name(),
                account.getBalance(), account.getStatus().name(), account.getCreatedAt());
    }
}

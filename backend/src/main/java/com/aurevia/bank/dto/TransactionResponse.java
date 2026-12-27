package com.aurevia.bank.dto;

import com.aurevia.bank.entity.BankTransaction;

import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(String referenceId, String transactionType, BigDecimal amount, String description,
                                  String senderAccountNumber, String receiverAccountNumber,
                                  Instant transactionDate, String status) {
    public static TransactionResponse from(BankTransaction transaction) {
        return new TransactionResponse(transaction.getReferenceId(), transaction.getTransactionType().name(),
                transaction.getAmount(), transaction.getDescription(),
                transaction.getSenderAccount() == null ? null : transaction.getSenderAccount().getAccountNumber(),
                transaction.getReceiverAccount() == null ? null : transaction.getReceiverAccount().getAccountNumber(),
                transaction.getTransactionDate(), transaction.getStatus().name());
    }
}

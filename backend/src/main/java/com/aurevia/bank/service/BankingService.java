package com.aurevia.bank.service;

import com.aurevia.bank.dto.AccountResponse;
import com.aurevia.bank.dto.TransactionResponse;
import com.aurevia.bank.dto.TransferRequest;
import com.aurevia.bank.entity.*;
import com.aurevia.bank.exception.ApiException;
import com.aurevia.bank.repository.BankAccountRepository;
import com.aurevia.bank.repository.BankTransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
public class BankingService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final BankAccountRepository accountRepository;
    private final BankTransactionRepository transactionRepository;

    public BankingService(BankAccountRepository accountRepository,
                          BankTransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public TransactionResponse deposit(Long accountId, String email, BigDecimal amount) {
        BankAccount account = lockOwnedAccount(accountId, email);
        validateActive(account);
        validateAmount(amount);
        amount = amount.setScale(2);
        account.deposit(amount);
        return TransactionResponse.from(transactionRepository.save(new BankTransaction(
                referenceId(), TransactionType.DEPOSIT, amount, "Cash deposit", null, account)));
    }

    @Transactional
    public TransactionResponse withdraw(Long accountId, String email, BigDecimal amount) {
        BankAccount account = lockOwnedAccount(accountId, email);
        validateActive(account);
        validateAmount(amount);
        amount = amount.setScale(2);
        if (account.getBalance().compareTo(amount) < 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Insufficient balance");
        }
        account.withdraw(amount);
        return TransactionResponse.from(transactionRepository.save(new BankTransaction(
                referenceId(), TransactionType.WITHDRAWAL, amount, "Cash withdrawal", account, null)));
    }

    @Transactional
    public TransactionResponse transfer(String email, TransferRequest request) {
        BankAccount senderReference = accountRepository.findByIdAndOwner_Email(request.senderAccountId(), email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sender account not found"));
        BankAccount receiverReference = accountRepository.findByAccountNumber(request.receiverAccountNumber().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Receiver account not found"));
        if (senderReference.getId().equals(receiverReference.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot transfer money to the same account");
        }

        Long firstId = Math.min(senderReference.getId(), receiverReference.getId());
        Long secondId = Math.max(senderReference.getId(), receiverReference.getId());
        BankAccount first = lockAccount(firstId);
        BankAccount second = lockAccount(secondId);
        BankAccount sender = senderReference.getId().equals(firstId) ? first : second;
        BankAccount receiver = receiverReference.getId().equals(firstId) ? first : second;

        if (!sender.getOwner().getEmail().equals(email)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Sender account not found");
        }
        validateActive(sender);
        validateActive(receiver);
        validateAmount(request.amount());
        BigDecimal amount = request.amount().setScale(2);
        if (sender.getBalance().compareTo(amount) < 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Insufficient balance");
        }

        sender.withdraw(amount);
        receiver.deposit(amount);
        BankTransaction transaction = transactionRepository.save(new BankTransaction(referenceId(),
                TransactionType.TRANSFER, amount,
                "Transfer to " + receiver.getAccountNumber(), sender, receiver));
        return TransactionResponse.from(transaction);
    }

    @Transactional(readOnly = true)
    public AccountResponse balance(Long accountId, String email) {
        BankAccount account = accountRepository.findByIdAndOwner_Email(accountId, email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found"));
        return AccountResponse.from(account);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> history(String email) {
        return transactionRepository
                .findDistinctBySenderAccount_Owner_EmailOrReceiverAccount_Owner_EmailOrderByTransactionDateDesc(
                        email, email)
                .stream().map(TransactionResponse::from).toList();
    }

    private BankAccount lockOwnedAccount(Long accountId, String email) {
        BankAccount account = lockAccount(accountId);
        if (!account.getOwner().getEmail().equals(email)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Account not found");
        }
        return account;
    }

    private BankAccount lockAccount(Long accountId) {
        return accountRepository.findByIdForUpdate(accountId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found"));
    }

    private void validateActive(BankAccount account) {
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "This account is not active");
        }
    }

    private void validateAmount(BigDecimal amount) {
        if (amount == null || amount.scale() > 2 || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Amount must be positive and have at most two decimal places");
        }
    }

    private String referenceId() {
        return "AUR-TXN-" + Long.toUnsignedString(RANDOM.nextLong(), 36).toUpperCase();
    }
}

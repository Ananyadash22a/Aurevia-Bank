package com.aurevia.bank.service;

import com.aurevia.bank.dto.AccountResponse;
import com.aurevia.bank.dto.CreateAccountRequest;
import com.aurevia.bank.entity.BankAccount;
import com.aurevia.bank.entity.BankUser;
import com.aurevia.bank.exception.ApiException;
import com.aurevia.bank.repository.BankAccountRepository;
import com.aurevia.bank.repository.BankUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;

@Service
public class AccountService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final BankAccountRepository accountRepository;
    private final BankUserRepository userRepository;

    public AccountService(BankAccountRepository accountRepository, BankUserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AccountResponse create(String email, CreateAccountRequest request) {
        BankUser owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
        for (int attempt = 0; attempt < 10; attempt++) {
            String accountNumber = "AUR" + String.format(Locale.ROOT, "%012d",
                    RANDOM.nextLong(1_000_000_000_000L));
            if (!accountRepository.existsByAccountNumber(accountNumber)) {
                return AccountResponse.from(accountRepository.save(
                        new BankAccount(accountNumber, request.accountType(), owner)));
            }
        }
        throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Could not generate an account number; try again");
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> list(String email) {
        return accountRepository.findByOwner_EmailOrderByCreatedAtDesc(email).stream()
                .map(AccountResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse getOwnedAccount(Long accountId, String email) {
        return AccountResponse.from(requireOwnedAccount(accountId, email));
    }

    public BankAccount requireOwnedAccount(Long accountId, String email) {
        return accountRepository.findByIdAndOwner_Email(accountId, email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found"));
    }
}

package com.aurevia.bank.controller;

import com.aurevia.bank.dto.*;
import com.aurevia.bank.entity.BankUser;
import com.aurevia.bank.service.AccountService;
import com.aurevia.bank.service.BankingService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {
    private final AccountService accountService;
    private final BankingService bankingService;

    public AccountController(AccountService accountService, BankingService bankingService) {
        this.accountService = accountService;
        this.bankingService = bankingService;
    }

    @PostMapping
    public AccountResponse create(@AuthenticationPrincipal BankUser user,
                                  @Valid @RequestBody CreateAccountRequest request) {
        return accountService.create(user.getEmail(), request);
    }

    @GetMapping
    public List<AccountResponse> list(@AuthenticationPrincipal BankUser user) {
        return accountService.list(user.getEmail());
    }

    @GetMapping("/{accountId}")
    public AccountResponse get(@AuthenticationPrincipal BankUser user, @PathVariable Long accountId) {
        return accountService.getOwnedAccount(accountId, user.getEmail());
    }

    @GetMapping("/{accountId}/balance")
    public AccountResponse balance(@AuthenticationPrincipal BankUser user, @PathVariable Long accountId) {
        return bankingService.balance(accountId, user.getEmail());
    }

    @PostMapping("/{accountId}/deposit")
    public TransactionResponse deposit(@AuthenticationPrincipal BankUser user, @PathVariable Long accountId,
                                       @Valid @RequestBody AmountRequest request) {
        return bankingService.deposit(accountId, user.getEmail(), request.amount());
    }

    @PostMapping("/{accountId}/withdraw")
    public TransactionResponse withdraw(@AuthenticationPrincipal BankUser user, @PathVariable Long accountId,
                                        @Valid @RequestBody AmountRequest request) {
        return bankingService.withdraw(accountId, user.getEmail(), request.amount());
    }
}

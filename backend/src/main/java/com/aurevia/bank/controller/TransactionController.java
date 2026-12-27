package com.aurevia.bank.controller;

import com.aurevia.bank.dto.TransactionResponse;
import com.aurevia.bank.entity.BankUser;
import com.aurevia.bank.service.BankingService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {
    private final BankingService bankingService;

    public TransactionController(BankingService bankingService) {
        this.bankingService = bankingService;
    }

    @GetMapping
    public List<TransactionResponse> history(@AuthenticationPrincipal BankUser user) {
        return bankingService.history(user.getEmail());
    }
}

package com.aurevia.bank.controller;

import com.aurevia.bank.dto.TransactionResponse;
import com.aurevia.bank.dto.TransferRequest;
import com.aurevia.bank.entity.BankUser;
import com.aurevia.bank.service.BankingService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transfers")
public class TransferController {
    private final BankingService bankingService;

    public TransferController(BankingService bankingService) {
        this.bankingService = bankingService;
    }

    @PostMapping
    public TransactionResponse transfer(@AuthenticationPrincipal BankUser user,
                                        @Valid @RequestBody TransferRequest request) {
        return bankingService.transfer(user.getEmail(), request);
    }
}

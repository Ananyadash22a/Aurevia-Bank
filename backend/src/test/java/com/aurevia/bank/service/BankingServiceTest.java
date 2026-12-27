package com.aurevia.bank.service;

import com.aurevia.bank.dto.TransferRequest;
import com.aurevia.bank.entity.AccountStatus;
import com.aurevia.bank.entity.BankAccount;
import com.aurevia.bank.entity.BankTransaction;
import com.aurevia.bank.entity.BankUser;
import com.aurevia.bank.exception.ApiException;
import com.aurevia.bank.repository.BankAccountRepository;
import com.aurevia.bank.repository.BankTransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BankingServiceTest {
    @Mock
    private BankAccountRepository accountRepository;
    @Mock
    private BankTransactionRepository transactionRepository;
    @Mock
    private BankAccount sender;
    @Mock
    private BankAccount receiver;
    @Mock
    private BankUser senderOwner;

    private BankingService bankingService;

    @BeforeEach
    void setUp() {
        bankingService = new BankingService(accountRepository, transactionRepository);
    }

    @Test
    void transferDebitsAndCreditsAndCreatesALedgerRecord() {
        stubTransferAccounts(new BigDecimal("125.00"));
        when(sender.getAccountNumber()).thenReturn("AUR000000000001");
        when(receiver.getAccountNumber()).thenReturn("AUR000000000002");
        when(transactionRepository.save(any(BankTransaction.class))).thenAnswer(invocation -> {
            return invocation.getArgument(0);
        });

        var result = bankingService.transfer("sender@example.com",
                new TransferRequest(1L, "AUR000000000002", new BigDecimal("25.00")));

        assertEquals("TRANSFER", result.transactionType());
        assertEquals(new BigDecimal("25.00"), result.amount());
        assertEquals("AUR000000000001", result.senderAccountNumber());
        assertEquals("AUR000000000002", result.receiverAccountNumber());
        assertEquals("COMPLETED", result.status());
        assertNotNull(result.referenceId());
        verify(sender).withdraw(new BigDecimal("25.00"));
        verify(receiver).deposit(new BigDecimal("25.00"));
        verify(transactionRepository).save(any(BankTransaction.class));
    }

    @Test
    void insufficientTransferDoesNotChangeEitherAccountOrWriteATransaction() {
        stubTransferAccounts(new BigDecimal("10.00"));

        ApiException exception = assertThrows(ApiException.class, () -> bankingService.transfer(
                "sender@example.com", new TransferRequest(1L, "AUR000000000002", new BigDecimal("25.00"))));

        assertEquals("Insufficient balance", exception.getMessage());
        verify(sender, never()).withdraw(any());
        verify(receiver, never()).deposit(any());
        verifyNoInteractions(transactionRepository);
    }

    @Test
    void transferToTheSameAccountIsRejected() {
        when(accountRepository.findByIdAndOwner_Email(1L, "sender@example.com")).thenReturn(Optional.of(sender));
        when(sender.getId()).thenReturn(1L);
        when(accountRepository.findByAccountNumber("AUR000000000001")).thenReturn(Optional.of(sender));

        ApiException exception = assertThrows(ApiException.class, () -> bankingService.transfer(
                "sender@example.com", new TransferRequest(1L, "AUR000000000001", BigDecimal.ONE)));

        assertEquals("You cannot transfer money to the same account", exception.getMessage());
        verify(accountRepository, never()).findByIdForUpdate(any());
    }

    @Test
    void depositCreditsTheOwnedAccountAndRecordsTheTransaction() {
        stubOwnedSender();
        when(sender.getAccountNumber()).thenReturn("AUR000000000001");
        when(transactionRepository.save(any(BankTransaction.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = bankingService.deposit(1L, "sender@example.com", new BigDecimal("5.25"));

        assertEquals("DEPOSIT", result.transactionType());
        assertEquals("AUR000000000001", result.receiverAccountNumber());
        verify(sender).deposit(new BigDecimal("5.25"));
        verify(transactionRepository).save(any(BankTransaction.class));
    }

    @Test
    void withdrawalWithInsufficientFundsDoesNotWriteATransaction() {
        stubOwnedSender();
        when(sender.getBalance()).thenReturn(new BigDecimal("10.00"));

        ApiException exception = assertThrows(ApiException.class,
                () -> bankingService.withdraw(1L, "sender@example.com", new BigDecimal("10.01")));

        assertEquals("Insufficient balance", exception.getMessage());
        verify(sender, never()).withdraw(any());
        verifyNoInteractions(transactionRepository);
    }

    @Test
    void customerCannotDepositIntoAnotherCustomersAccount() {
        when(sender.getOwner()).thenReturn(senderOwner);
        when(senderOwner.getEmail()).thenReturn("someone-else@example.com");
        when(accountRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(sender));

        ApiException exception = assertThrows(ApiException.class,
                () -> bankingService.deposit(1L, "sender@example.com", new BigDecimal("5.00")));

        assertEquals("Account not found", exception.getMessage());
        verifyNoInteractions(transactionRepository);
    }

    private void stubTransferAccounts(BigDecimal senderBalance) {
        when(sender.getId()).thenReturn(1L);
        when(receiver.getId()).thenReturn(2L);
        when(sender.getOwner()).thenReturn(senderOwner);
        when(senderOwner.getEmail()).thenReturn("sender@example.com");
        when(sender.getStatus()).thenReturn(AccountStatus.ACTIVE);
        when(receiver.getStatus()).thenReturn(AccountStatus.ACTIVE);
        when(sender.getBalance()).thenReturn(senderBalance);
        when(accountRepository.findByIdAndOwner_Email(1L, "sender@example.com")).thenReturn(Optional.of(sender));
        when(accountRepository.findByAccountNumber("AUR000000000002")).thenReturn(Optional.of(receiver));
        when(accountRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(sender));
        when(accountRepository.findByIdForUpdate(2L)).thenReturn(Optional.of(receiver));
    }

    private void stubOwnedSender() {
        when(sender.getOwner()).thenReturn(senderOwner);
        when(senderOwner.getEmail()).thenReturn("sender@example.com");
        when(sender.getStatus()).thenReturn(AccountStatus.ACTIVE);
        when(accountRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(sender));
    }
}

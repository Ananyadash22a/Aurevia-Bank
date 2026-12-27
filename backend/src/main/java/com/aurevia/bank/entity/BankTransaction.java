package com.aurevia.bank.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "bank_transactions",
        indexes = {
                @Index(name = "idx_transactions_date", columnList = "transaction_date"),
                @Index(name = "idx_transactions_sender", columnList = "sender_account_id"),
                @Index(name = "idx_transactions_receiver", columnList = "receiver_account_id")
        })
public class BankTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_id", nullable = false, unique = true, length = 40)
    private String referenceId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TransactionType transactionType;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 240)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_account_id")
    private BankAccount senderAccount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_account_id")
    private BankAccount receiverAccount;

    @Column(name = "transaction_date", nullable = false, updatable = false)
    private Instant transactionDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TransactionStatus status = TransactionStatus.COMPLETED;

    protected BankTransaction() {
    }

    public BankTransaction(String referenceId, TransactionType transactionType, BigDecimal amount,
                           String description, BankAccount senderAccount, BankAccount receiverAccount) {
        this.referenceId = referenceId;
        this.transactionType = transactionType;
        this.amount = amount;
        this.description = description;
        this.senderAccount = senderAccount;
        this.receiverAccount = receiverAccount;
        this.transactionDate = Instant.now();
    }

    public Long getId() { return id; }
    public String getReferenceId() { return referenceId; }
    public TransactionType getTransactionType() { return transactionType; }
    public BigDecimal getAmount() { return amount; }
    public String getDescription() { return description; }
    public BankAccount getSenderAccount() { return senderAccount; }
    public BankAccount getReceiverAccount() { return receiverAccount; }
    public Instant getTransactionDate() { return transactionDate; }
    public TransactionStatus getStatus() { return status; }
}

package com.aurevia.bank.repository;

import com.aurevia.bank.entity.BankTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BankTransactionRepository extends JpaRepository<BankTransaction, Long> {
    List<BankTransaction> findDistinctBySenderAccount_Owner_EmailOrReceiverAccount_Owner_EmailOrderByTransactionDateDesc(
            String senderEmail, String receiverEmail);
}

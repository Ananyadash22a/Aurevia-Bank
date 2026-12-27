DROP INDEX IF EXISTS idx_users_email;
DROP INDEX IF EXISTS idx_transactions_reference;

ALTER TABLE bank_accounts
    ADD CONSTRAINT chk_accounts_nonnegative_balance CHECK (balance >= 0);

ALTER TABLE bank_transactions
    ADD CONSTRAINT chk_transactions_positive_amount CHECK (amount > 0),
    ADD CONSTRAINT chk_transactions_account_direction CHECK (
        (transaction_type = 'DEPOSIT' AND sender_account_id IS NULL AND receiver_account_id IS NOT NULL)
        OR (transaction_type = 'WITHDRAWAL' AND sender_account_id IS NOT NULL AND receiver_account_id IS NULL)
        OR (transaction_type = 'TRANSFER' AND sender_account_id IS NOT NULL AND receiver_account_id IS NOT NULL)
    );

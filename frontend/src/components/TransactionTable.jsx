import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from 'lucide-react'
import { formatMoney } from '../services/money'

export default function TransactionTable({ transactions = [], accountNumber, accountNumbers = [], compact = false }) {
  if (!transactions.length) {
    return <div className="table-empty"><span className="empty-icon"><ArrowLeftRight size={18} /></span><span>No transactions yet. Your activity will appear here.</span></div>
  }
  return (
    <div className="table-scroll">
      <table className="transaction-table">
        <thead><tr><th>Transaction</th><th>Reference</th><th>Date</th><th className="align-right">Amount</th></tr></thead>
        <tbody>
          {transactions.slice(0, compact ? 5 : undefined).map((item) => {
            const incoming = item.receiverAccountNumber === accountNumber || accountNumbers.includes(item.receiverAccountNumber)
            const isCredit = item.transactionType === 'DEPOSIT' || (item.transactionType === 'TRANSFER' && incoming)
            const Icon = item.transactionType === 'TRANSFER' ? ArrowLeftRight : isCredit ? ArrowDownLeft : ArrowUpRight
            return (
              <tr key={item.referenceId}>
                <td><div className="transaction-name"><span className={`transaction-icon ${isCredit ? 'credit' : 'debit'}`}><Icon size={16} /></span><span><strong>{item.transactionType.toLowerCase()}</strong><small>{item.description}</small></span></div></td>
                <td className="reference-cell">{item.referenceId}</td>
                <td className="date-cell">{new Date(item.transactionDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                <td className={`align-right amount-cell ${isCredit ? 'amount-credit' : ''}`}>{isCredit ? '+' : '−'}{formatMoney(item.amount)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

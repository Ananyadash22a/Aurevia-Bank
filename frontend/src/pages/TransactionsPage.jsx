import { useEffect, useMemo, useState } from 'react'
import { ArrowDownWideNarrow, Download, Search, SlidersHorizontal } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'
import TransactionTable from '../components/TransactionTable'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [accounts, setAccounts] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([api.get('/transactions'), api.get('/accounts')])
      .then(([tx, accountResponse]) => { setTransactions(tx.data); setAccounts(accountResponse.data) })
      .catch((error) => toast.error(error.response?.data?.error || 'Could not load transaction history.'))
      .finally(() => setLoading(false))
  }, [])
  const filtered = useMemo(() => transactions.filter((item) => {
    const matchesType = filter === 'ALL' || item.transactionType === filter
    const searchText = `${item.referenceId} ${item.description} ${item.senderAccountNumber || ''} ${item.receiverAccountNumber || ''}`.toLowerCase()
    return matchesType && searchText.includes(query.toLowerCase().trim())
  }), [transactions, filter, query])
  const exportCsv = () => {
    const headers = ['Reference', 'Type', 'Amount', 'Description', 'From', 'To', 'Date', 'Status']
    const rows = filtered.map((item) => [item.referenceId, item.transactionType, item.amount, item.description, item.senderAccountNumber || '', item.receiverAccountNumber || '', item.transactionDate, item.status])
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'aurevia-transactions.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }
  const accountNumber = accounts[0]?.accountNumber
  return (
    <div className="page-stack">
      <div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">YOUR MONEY, IN MOTION</span><h2>Every move, accounted for.</h2><p>A complete view of your portfolio transaction history.</p></div><button className="button button-outline button-export" onClick={exportCsv} disabled={!filtered.length}><Download size={15} /> Export CSV</button></div>
      <section className="panel transactions-panel">
        <div className="transaction-toolbar"><div className="transaction-toolbar-title"><span className="eyebrow">ACTIVITY LEDGER</span><h3>{transactions.length} {transactions.length === 1 ? 'transaction' : 'transactions'}</h3></div><div className="transaction-controls"><label className="search-box"><Search size={16} /><input aria-label="Search transactions" placeholder="Search reference or account" value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="filter-select"><SlidersHorizontal size={15} /><select aria-label="Filter transactions" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="ALL">All activity</option><option value="DEPOSIT">Deposits</option><option value="WITHDRAWAL">Withdrawals</option><option value="TRANSFER">Transfers</option></select><ArrowDownWideNarrow size={14} /></label></div></div>
        {loading ? <div className="skeleton skeleton-table" /> : filtered.length ? <TransactionTable transactions={filtered} accountNumber={accountNumber} accountNumbers={accounts.map((account) => account.accountNumber)} /> : <div className="table-empty transaction-no-results">{transactions.length ? 'No transactions match your search.' : 'No transactions yet. Activity will appear here.'}</div>}
        <div className="table-footnote">Showing your own account activity only. <span>Amounts shown in INR</span></div>
      </section>
    </div>
  )
}

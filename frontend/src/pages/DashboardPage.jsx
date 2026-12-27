import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, Plus, Sparkles, Wallet } from 'lucide-react'
import { toast } from 'react-toastify'
import EmptyState from '../components/EmptyState'
import StatCard from '../components/StatCard'
import TransactionTable from '../components/TransactionTable'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { formatCents, formatMoney, moneyToCents, sumMoney } from '../services/money'

const compactCurrency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

function ActivityChart({ data }) {
  const maxCents = data.reduce((max, item) => item.activityCents > max ? item.activityCents : max, 1n)
  const points = data.map((item, index) => ({
    ...item,
    x: 65 + (index * 415) / Math.max(data.length - 1, 1),
    y: 126 - (Number((item.activityCents * 10000n) / maxCents) / 10000) * 94,
  }))
  const line = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ')
  const area = `${line} L ${points.at(-1).x} 137 L ${points[0].x} 137 Z`

  return (
    <svg className="activity-chart" viewBox="0 0 500 166" role="img" aria-label="Monthly transaction activity for the last six months">
      <defs><linearGradient id="activity-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#846dff" stopOpacity=".28" /><stop offset="95%" stopColor="#846dff" stopOpacity="0" /></linearGradient></defs>
      {[32, 66, 100, 134].map((y) => <line key={y} x1="55" x2="480" y1={y} y2={y} stroke="#252b3b" strokeDasharray="4 6" />)}
      <path d={area} fill="url(#activity-gradient)" />
      <path d={line} fill="none" stroke="#957eff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((point) => <g key={point.month}><circle cx={point.x} cy={point.y} r="3.2" fill="#a494ff"><title>{point.month}: {formatMoney(point.activity)}</title></circle><text x={point.x} y="158" textAnchor="middle" fill="#7e879b" fontSize="11">{point.month}</text></g>)}
      <text x="50" y="35" textAnchor="end" fill="#7e879b" fontSize="9">{compactCurrency.format(maxCents / 100n)}</text>
      <text x="50" y="103" textAnchor="end" fill="#7e879b" fontSize="9">{compactCurrency.format(maxCents / 200n)}</text>
    </svg>
  )
}

function chartData(transactions) {
  return Array.from({ length: 6 }, (_, offset) => {
    const monthDate = new Date()
    monthDate.setDate(1)
    monthDate.setMonth(monthDate.getMonth() - (5 - offset))
    const totalCents = transactions.filter((item) => {
      const date = new Date(item.transactionDate)
      return date.getMonth() === monthDate.getMonth() && date.getFullYear() === monthDate.getFullYear()
    }).reduce((sum, item) => sum + moneyToCents(item.amount), 0n)
    return {
      month: monthDate.toLocaleDateString('en-IN', { month: 'short' }),
      activity: formatCents(totalCents),
      activityCents: totalCents,
    }
  })
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([api.get('/accounts'), api.get('/transactions')])
      .then(([accountResponse, transactionResponse]) => {
        setAccounts(accountResponse.data)
        setTransactions(transactionResponse.data)
      })
      .catch((error) => toast.error(error.response?.data?.error || 'Could not load your banking overview.'))
      .finally(() => setLoading(false))
  }, [])

  const total = useMemo(() => sumMoney(accounts.map((item) => item.balance)), [accounts])
  const chart = useMemo(() => chartData(transactions), [transactions])
  const primaryAccount = accounts[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (loading) return <div className="skeleton-grid"><div className="skeleton skeleton-wide" /><div className="skeleton" /><div className="skeleton" /><div className="skeleton skeleton-panel" /></div>
  if (!accounts.length) return <div className="dashboard-intro"><div className="welcome-copy"><span className="eyebrow">YOUR FINANCIAL SPACE</span><h2>{greeting}, {user?.fullName?.split(' ')[0]}.</h2><p>Your Aurevia journey starts with your first account.</p></div><EmptyState title="A fresh start, made simple." detail="Open an account to start seeing your money in a whole new light." /></div>

  return (
    <div className="dashboard-page">
      <div className="welcome-row"><div><span className="eyebrow">YOUR FINANCIAL SPACE <Sparkles size={13} /></span><h2>{greeting}, {user?.fullName?.split(' ')[0]}.</h2><p>Here’s what’s happening with your money today.</p></div><span className="date-chip">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
      <section className="stats-grid">
        <div className="balance-hero-card"><div className="balance-card-orb" /><div className="balance-hero-top"><span><Wallet size={16} /> TOTAL AVAILABLE BALANCE</span><span className="balance-live"><i /> All accounts</span></div><strong>{total}</strong><div className="balance-hero-bottom"><span>{accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} with Aurevia</span><Link to="/app/balance">View details <ArrowRight size={14} /></Link></div></div>
        <StatCard label="Open accounts" value={accounts.length.toString().padStart(2, '0')} detail="Your accounts at a glance" icon="card" tone="blue" delay={.08} />
        <StatCard label="Transactions" value={transactions.length.toString().padStart(2, '0')} detail="All-time activity" icon="up" tone="violet" delay={.16} />
      </section>
      <section className="quick-actions">
        <div className="section-title"><div><span className="eyebrow">MAKE A MOVE</span><h3>Quick actions</h3></div><span className="subtle-caption">Your banking, one step away</span></div>
        <div className="action-grid">
          <Link to="/app/deposit" className="action-card"><span className="action-icon action-purple"><ArrowDownLeft size={19} /></span><span><strong>Deposit money</strong><small>Add funds to an account</small></span><ArrowRight size={16} className="action-arrow" /></Link>
          <Link to="/app/withdraw" className="action-card"><span className="action-icon action-blue"><ArrowUpRight size={19} /></span><span><strong>Withdraw</strong><small>Access your available funds</small></span><ArrowRight size={16} className="action-arrow" /></Link>
          <Link to="/app/transfer" className="action-card"><span className="action-icon action-amber"><ArrowLeftRight size={19} /></span><span><strong>Send a transfer</strong><small>Move money between people</small></span><ArrowRight size={16} className="action-arrow" /></Link>
          <Link to="/app/accounts/new" className="action-card"><span className="action-icon action-green"><Plus size={19} /></span><span><strong>New account</strong><small>Make space for what's next</small></span><ArrowRight size={16} className="action-arrow" /></Link>
        </div>
      </section>
      <section className="overview-grid">
        <div className="panel activity-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR ACCOUNTS</span><h3>Account overview</h3></div><Link to="/app/accounts" className="subtle-link">All accounts <ArrowRight size={14} /></Link></div>
          <div className="account-overview-list">{accounts.slice(0, 3).map((account) => <div className="account-overview-item" key={account.id}><span className={`account-avatar ${account.accountType === 'CURRENT' ? 'account-current' : ''}`}><Wallet size={17} /></span><span className="account-overview-meta"><strong>{account.accountType.charAt(0) + account.accountType.slice(1).toLowerCase()} account</strong><small>•••• {account.accountNumber.slice(-4)} <i>·</i> {account.status.toLowerCase()}</small></span><strong className="account-balance">{formatMoney(account.balance)}</strong></div>)}</div>
          <Link to="/app/accounts/new" className="add-account-link"><Plus size={15} /> Open another account</Link>
        </div>
        <div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">THE BIG PICTURE</span><h3>Monthly activity</h3></div><span className="chart-period">Last 6 months</span></div>
          <div className="chart-wrap"><ActivityChart data={chart} /></div>
        </div>
      </section>
      <section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h3>Your latest transactions</h3></div><Link to="/app/transactions" className="subtle-link">View all <ArrowRight size={14} /></Link></div><TransactionTable transactions={transactions} accountNumber={primaryAccount?.accountNumber} accountNumbers={accounts.map((account) => account.accountNumber)} compact /></section>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CreditCard, Sparkles, Wallet } from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'
import EmptyState from '../components/EmptyState'
import { formatMoney } from '../services/money'

export default function BalancePage() {
  const [accounts, setAccounts] = useState([])
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = searchParams.get('account')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.get('/accounts').then(({ data }) => {
      setAccounts(data)
      if (!selected && data[0]) setSearchParams({ account: String(data[0].id) }, { replace: true })
    }).catch((error) => toast.error(error.response?.data?.error || 'Could not load your account balance.'))
      .finally(() => setLoading(false))
  }, [])
  if (loading) return <div className="skeleton skeleton-panel" />
  if (!accounts.length) return <div className="page-stack"><div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">A CLEAR VIEW</span><h2>Know where you stand.</h2><p>Your balance, clearly and simply.</p></div></div><div className="form-panel"><EmptyState title="Create your first account." detail="Your account balance will appear here once you open an account." /></div></div>
  const account = accounts.find((item) => String(item.id) === selected) || accounts[0]
  return (
    <div className="page-stack"><div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">A CLEAR VIEW</span><h2>Know where you stand.</h2><p>Your balance, clearly and simply.</p></div></div>
      <div className="balance-page-layout"><div className="balance-display-card"><span className="balance-card-glow" /><div className="balance-display-top"><span><Sparkles size={16} /> AVAILABLE BALANCE</span><span className="status-pill status-active"><i /> Active</span></div><strong>{formatMoney(account.balance)}</strong><p>Available in your {account.accountType.toLowerCase()} account</p><div className="balance-display-bottom"><span>ACCOUNT NUMBER<strong>{account.accountNumber}</strong></span><span>ACCOUNT TYPE<strong>{account.accountType}</strong></span></div></div>
        <div className="balance-side-panel"><span className="eyebrow">YOUR ACCOUNTS</span>{accounts.map((item) => <button key={item.id} onClick={() => setSearchParams({ account: String(item.id) })} className={`balance-account-choice ${item.id === account.id ? 'balance-choice-active' : ''}`}><span className="balance-choice-icon"><Wallet size={17} /></span><span><strong>{item.accountType} account</strong><small>•••• {item.accountNumber.slice(-4)}</small></span><strong className="balance-choice-amount">{formatMoney(item.balance)}</strong></button>)}</div>
      </div>
      <section className="balance-actions"><div className="section-title"><div><span className="eyebrow">WHAT WOULD YOU LIKE TO DO?</span><h3>Your next move</h3></div></div><div className="balance-action-grid"><Link to={`/app/deposit?account=${account.id}`}><ArrowDownLeft size={18} /><span>Deposit funds</span></Link><Link to={`/app/withdraw?account=${account.id}`}><ArrowUpRight size={18} /><span>Withdraw funds</span></Link><Link to="/app/transfer"><ArrowLeftRight size={18} /><span>Send a transfer</span></Link></div></section>
    </div>
  )
}

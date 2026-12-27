import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, CreditCard, LockKeyhole, Plus, Sparkles, Wallet } from 'lucide-react'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import api from '../services/api'
import EmptyState from '../components/EmptyState'
import FormField from '../components/FormField'
import { formatMoney } from '../services/money'

export function AccountsPage() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.get('/accounts').then(({ data }) => setAccounts(data))
      .catch((error) => toast.error(error.response?.data?.error || 'Could not load accounts.'))
      .finally(() => setLoading(false))
  }, [])
  if (loading) return <div className="skeleton skeleton-panel" />
  return (
    <div className="page-stack">
      <div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">YOUR MONEY, ORGANIZED</span><h2>Accounts that fit your life.</h2><p>Keep track of your Aurevia accounts in one clear view.</p></div><Link className="button button-primary" to="/app/accounts/new"><Plus size={16} /> Open an account</Link></div>
      {accounts.length ? <div className="accounts-grid">{accounts.map((account, index) => <motion.article className="account-card" key={account.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .07 }}><div className="account-card-top"><span className={`account-large-icon ${account.accountType === 'CURRENT' ? 'account-current' : ''}`}><CreditCard size={20} /></span><span className={`status-pill ${account.status === 'ACTIVE' ? 'status-active' : ''}`}><i />{account.status.toLowerCase()}</span></div><span className="account-type-label">{account.accountType} ACCOUNT</span><strong className="account-card-balance">{formatMoney(account.balance)}</strong><div className="account-number-display"><span>ACCOUNT NUMBER</span><strong>{account.accountNumber}</strong><button type="button" onClick={() => { navigator.clipboard.writeText(account.accountNumber).then(() => toast.success('Account number copied.')).catch(() => toast.error('Could not copy account number.')) }}>Copy</button></div><div className="account-card-foot"><span>Opened {new Date(account.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span><Link to={`/app/balance?account=${account.id}`}>Account details <ArrowRight size={14} /></Link></div></motion.article>)}</div>
        : <EmptyState title="A fresh start, made simple." detail="Open your first Aurevia account to bring your money together." />}
    </div>
  )
}

export function CreateAccountPage() {
  const [accountType, setAccountType] = useState('SAVINGS')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await api.post('/accounts', { accountType })
      toast.success('Your new account is ready.')
      navigate(`/app/balance?account=${data.id}`)
    } catch (error) {
      toast.error(error.response?.data?.error || 'We could not open your account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <div className="page-stack">
      <div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">A NEW WAY TO ORGANIZE</span><h2>Make room for more.</h2><p>Choose the account that suits what you have in mind.</p></div></div>
      <div className="form-panel account-create-panel"><div className="form-panel-heading"><span className="form-heading-icon"><Sparkles size={18} /></span><div><h3>Choose your account</h3><p>You can open another account at any time.</p></div></div>
        <form onSubmit={submit}>
          <div className="account-type-options">
            <button type="button" className={`account-type-option ${accountType === 'SAVINGS' ? 'account-type-selected' : ''}`} onClick={() => setAccountType('SAVINGS')}><span className="type-radio">{accountType === 'SAVINGS' && <i />}</span><span className="type-option-icon"><Wallet size={19} /></span><span className="type-copy"><strong>Savings account</strong><small>A simple place for your everyday goals.</small></span><Check size={17} className="type-check" /></button>
            <button type="button" className={`account-type-option ${accountType === 'CURRENT' ? 'account-type-selected' : ''}`} onClick={() => setAccountType('CURRENT')}><span className="type-radio">{accountType === 'CURRENT' && <i />}</span><span className="type-option-icon type-current"><CreditCard size={19} /></span><span className="type-copy"><strong>Current account</strong><small>Keep your active spending in view.</small></span><Check size={17} className="type-check" /></button>
          </div>
          <div className="notice-box"><LockKeyhole size={16} /><span>Your account number is generated securely. This is a portfolio banking simulation; no real money is held or transferred.</span></div>
          <div className="form-actions"><Link className="button button-ghost" to="/app/accounts">Cancel</Link><button className="button button-primary" disabled={submitting}>{submitting ? <span className="button-spinner" /> : <>Open account <ArrowRight size={16} /></>}</button></div>
        </form>
      </div>
    </div>
  )
}

export function OperationPage({ mode }) {
  const isTransfer = mode === 'transfer'
  const isDeposit = mode === 'deposit'
  const [accounts, setAccounts] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [amount, setAmount] = useState('')
  const [receiver, setReceiver] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const accountIdFromQuery = new URLSearchParams(window.location.search).get('account')
  useEffect(() => {
    api.get('/accounts').then(({ data }) => {
      setAccounts(data)
      const selected = data.find((item) => String(item.id) === accountIdFromQuery) || data[0]
      if (selected) setSelectedId(String(selected.id))
    }).catch((error) => toast.error(error.response?.data?.error || 'Could not load your accounts.'))
  }, [accountIdFromQuery])

  const selectedAccount = accounts.find((item) => String(item.id) === selectedId)
  const title = isTransfer ? 'Send money, thoughtfully.' : isDeposit ? 'Add funds to your account.' : 'Your money, when you need it.'
  const subtitle = isTransfer ? 'Move funds to another Aurevia account.' : isDeposit ? 'Record a deposit in your portfolio account.' : 'Withdraw funds from your available balance.'
  const submit = async (event) => {
    event.preventDefault()
    if (!selectedId) return toast.error('Choose an account first.')
    if (!/^\d+(\.\d{1,2})?$/.test(amount) || !/[1-9]/.test(amount)) return toast.error('Enter a positive amount with up to two decimal places.')
    if (isTransfer && !receiver.trim()) return toast.error('Enter the receiver account number.')
    setSubmitting(true)
    try {
      const path = isTransfer ? '/transfers' : `/accounts/${selectedId}/${isDeposit ? 'deposit' : 'withdraw'}`
      const payload = isTransfer
        ? { senderAccountId: Number(selectedId), receiverAccountNumber: receiver.trim(), amount }
        : { amount }
      const { data } = await api.post(path, payload)
      setReceipt(data)
      setAmount('')
      setReceiver('')
      toast.success(isTransfer ? 'Transfer completed.' : isDeposit ? 'Deposit recorded.' : 'Withdrawal completed.')
      api.get('/accounts').then(({ data: updated }) => setAccounts(updated))
        .catch(() => toast.warning('Transaction recorded. Refresh the page to see updated balances.'))
    } catch (error) {
      toast.error(error.response?.data?.error || 'The transaction could not be completed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!accounts.length) return <div className="page-stack"><div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">BANKING, MADE SIMPLE</span><h2>{title}</h2><p>{subtitle}</p></div></div><div className="form-panel"><EmptyState title="First, open an account." detail="You'll need an Aurevia account before you can make a transaction." /></div></div>
  return (
    <div className="page-stack">
      <div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">BANKING, MADE SIMPLE</span><h2>{title}</h2><p>{subtitle}</p></div></div>
      <div className="operation-layout">
        <div className="form-panel operation-form-panel"><div className="form-panel-heading"><span className={`form-heading-icon ${isTransfer ? 'heading-blue' : ''}`}>{isTransfer ? <ArrowRight size={18} /> : isDeposit ? <Plus size={18} /> : <Wallet size={18} />}</span><div><h3>Transaction details</h3><p>All transactions are securely recorded to your account.</p></div></div>
          <form onSubmit={submit} className="operation-form">
            <label className="form-field"><span>From account</span><div className="select-wrap"><select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>{accounts.map((account) => <option key={account.id} value={account.id}>{account.accountType} ···· {account.accountNumber.slice(-4)} — {formatMoney(account.balance)}</option>)}</select><ChevronDown size={16} /></div></label>
            {isTransfer && <FormField label="Receiver account number" placeholder="Enter the Aurevia account number" value={receiver} onChange={(event) => setReceiver(event.target.value)} autoComplete="off" />}
            <FormField label="Amount" type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} />
            <div className="available-balance"><span>Available balance</span><strong>{formatMoney(selectedAccount?.balance || '0.00')}</strong></div>
            <div className="notice-box"><LockKeyhole size={16} /><span>Transactions are simulated for this portfolio app. No real payment networks or real money are involved.</span></div>
            <button className="button button-primary operation-submit" type="submit" disabled={submitting}>{submitting ? <span className="button-spinner" /> : <>{isTransfer ? 'Review & send transfer' : isDeposit ? 'Confirm deposit' : 'Confirm withdrawal'} <ArrowRight size={16} /></>}</button>
          </form>
        </div>
        <div className="operation-aside"><span className="aside-orbit" /><span className="eyebrow">AUREVIA, WITH YOU</span><h3>Clarity in every move.</h3><p>Your account balances and transaction history update as soon as your transaction completes.</p><div className="aside-divider" /><div className="aside-detail"><span>01</span><p>Choose your account</p></div><div className="aside-detail"><span>02</span><p>Enter the amount</p></div><div className="aside-detail"><span>03</span><p>Confirm your transaction</p></div></div>
      </div>
      {receipt && <div className="receipt-overlay" role="presentation" onClick={() => setReceipt(null)}><motion.div className="receipt-modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} onClick={(event) => event.stopPropagation()}><span className="receipt-success"><Check size={24} /></span><span className="eyebrow">TRANSACTION COMPLETE</span><h3 id="receipt-title">{isTransfer ? 'Transfer sent.' : isDeposit ? 'Deposit recorded.' : 'Withdrawal complete.'}</h3><p>Your portfolio transaction has been securely recorded.</p><div className="receipt-amount">{formatMoney(receipt.amount)}</div><div className="receipt-reference"><span>REFERENCE ID</span><strong>{receipt.referenceId}</strong></div><button className="button button-primary receipt-done" onClick={() => setReceipt(null)}>Done</button></motion.div></div>}
    </div>
  )
}

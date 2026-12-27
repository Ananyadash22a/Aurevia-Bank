import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, Check, LogOut, Mail, Phone, ShieldCheck, UserRound, X } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [confirmingLogout, setConfirmingLogout] = useState(false)
  useEffect(() => {
    api.get('/accounts').then(({ data }) => setAccounts(data))
      .catch((error) => toast.error(error.response?.data?.error || 'Could not load your account details.'))
  }, [])
  return (
    <div className="page-stack"><div className="page-intro-row"><div className="welcome-copy"><span className="eyebrow">YOUR DETAILS, YOUR WAY</span><h2>A little more about you.</h2><p>Your Aurevia profile and account details.</p></div></div>
      <div className="profile-layout">
        <motion.section className="profile-identity-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div className="profile-avatar-large">{user?.fullName?.charAt(0).toUpperCase()}</div><span className="profile-member-pill"><i /> Aurevia member</span><h3>{user?.fullName}</h3><p>Member since {new Date(user?.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p><div className="profile-divider" /><div className="profile-identity-meta"><span><ShieldCheck size={15} /> Private profile</span><span><Check size={15} /> Secure access</span></div></motion.section>
        <section className="panel profile-details-panel"><div className="panel-heading"><div><span className="eyebrow">PERSONAL INFORMATION</span><h3>Your profile details</h3></div><span className="profile-readonly">Read only</span></div><div className="profile-detail-list"><div><span className="profile-detail-icon"><UserRound size={17} /></span><span><small>Full name</small><strong>{user?.fullName}</strong></span></div><div><span className="profile-detail-icon"><Mail size={17} /></span><span><small>Email address</small><strong>{user?.email}</strong></span></div><div><span className="profile-detail-icon"><Phone size={17} /></span><span><small>Phone number</small><strong>{user?.phone}</strong></span></div><div><span className="profile-detail-icon"><CalendarDays size={17} /></span><span><small>Member since</small><strong>{new Date(user?.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</strong></span></div></div>
          <div className="profile-account-section"><div className="profile-account-heading"><span className="eyebrow">LINKED ACCOUNTS</span><span>{accounts.length} total</span></div>{accounts.length ? accounts.map((item) => <div className="profile-account-row" key={item.id}><span className="profile-account-icon"><UserRound size={16} /></span><span><strong>{item.accountType} account</strong><small>•••• {item.accountNumber.slice(-4)}</small></span><span className="status-pill status-active"><i /> active</span></div>) : <p className="profile-no-accounts">No accounts linked yet.</p>}</div>
        </section>
      </div>
      <div className="logout-panel"><span className="logout-panel-icon"><LogOut size={17} /></span><span><strong>Leaving already?</strong><small>Your session will end on this device.</small></span><button className="button button-danger-outline" onClick={() => setConfirmingLogout(true)}>Log out <LogOut size={15} /></button></div>
      {confirmingLogout && <div className="receipt-overlay" role="presentation" onClick={() => setConfirmingLogout(false)}><motion.div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} onClick={(event) => event.stopPropagation()}><button className="icon-button modal-close" aria-label="Close" onClick={() => setConfirmingLogout(false)}><X size={17} /></button><span className="confirm-icon"><LogOut size={20} /></span><h3 id="logout-title">Log out of Aurevia?</h3><p>Your session on this device will end. Your data will stay safe and sound.</p><div className="confirm-actions"><button className="button button-ghost" onClick={() => setConfirmingLogout(false)}>Stay signed in</button><button className="button button-danger" onClick={logout}>Yes, log out</button></div></motion.div></div>}
    </div>
  )
}

import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeftRight, ArrowRight, ChevronDown, CreditCard, Grid2X2, Landmark,
  LogOut, Menu, Plus, Settings2, ShieldCheck, UserRound, Wallet, X,
} from 'lucide-react'
import Brand from '../components/Brand'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { label: 'Overview', to: '/app', icon: Grid2X2, end: true },
  { label: 'My accounts', to: '/app/accounts', icon: CreditCard },
  { label: 'Create account', to: '/app/accounts/new', icon: Plus },
  { label: 'Deposit', to: '/app/deposit', icon: ArrowRight },
  { label: 'Withdraw', to: '/app/withdraw', icon: Wallet },
  { label: 'Transfer money', to: '/app/transfer', icon: ArrowLeftRight },
  { label: 'Check balance', to: '/app/balance', icon: Landmark },
  { label: 'Transactions', to: '/app/transactions', icon: Settings2 },
]

const titles = {
  '/app': 'Overview', '/app/accounts': 'My accounts', '/app/accounts/new': 'Open an account',
  '/app/deposit': 'Deposit funds', '/app/withdraw': 'Withdraw funds',
  '/app/transfer': 'Transfer money', '/app/balance': 'Account balance',
  '/app/transactions': 'Transactions', '/app/profile': 'Your profile',
}

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const title = titles[location.pathname] || 'Aurevia'

  return (
    <div className="app-shell">
      <AnimatePresence>
        {menuOpen && <motion.button className="sidebar-scrim" aria-label="Close menu"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} />}
      </AnimatePresence>
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand"><Brand /><button className="icon-button sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={18} /></button></div>
        <div className="workspace-label">YOUR SPACE</div>
        <nav className="sidebar-nav">
          {navItems.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Overview' && <span className="nav-indicator" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-security"><ShieldCheck size={17} /><span><strong>Protected by design</strong><small>Your data stays yours</small></span></div>
        <NavLink to="/app/profile" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item profile-link ${isActive ? 'nav-active' : ''}`}><UserRound size={18} /><span>Profile</span></NavLink>
        <button className="nav-item logout-link" onClick={logout}><LogOut size={18} /><span>Log out</span></button>
        <div className="sidebar-foot">AUREVIA BANK <span>·</span> v1.0</div>
      </aside>
      <main className="app-main">
        <header className="app-topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <div className="topbar-title"><span>YOUR BANKING</span><h1>{title}</h1></div>
          <div className="topbar-actions">
            <span className="secure-pill"><span /> Secure session</span>
            <NavLink to="/app/profile" className="topbar-user"><span className="avatar">{user?.fullName?.charAt(0).toUpperCase()}</span><span><strong>{user?.fullName}</strong><small>Personal banking</small></span><ChevronDown size={15} /></NavLink>
          </div>
        </header>
        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname} initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}>
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
        <footer className="app-footer"><span>© {new Date().getFullYear()} Aurevia Bank</span><span>Banking beyond boundaries. Built for you.</span></footer>
      </main>
    </div>
  )
}

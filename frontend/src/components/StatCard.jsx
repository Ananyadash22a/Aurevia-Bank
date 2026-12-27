import { ArrowDownLeft, ArrowUpRight, CreditCard, Wallet } from 'lucide-react'
import { motion } from 'framer-motion'

const icons = { wallet: Wallet, card: CreditCard, down: ArrowDownLeft, up: ArrowUpRight }

export default function StatCard({ label, value, detail, icon = 'wallet', tone = 'violet', delay = 0 }) {
  const Icon = icons[icon] || Wallet
  return (
    <motion.article className={`stat-card stat-${tone}`} initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, delay }}>
      <div className="stat-top"><span className="stat-label">{label}</span><span className="stat-icon"><Icon size={18} /></span></div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </motion.article>
  )
}

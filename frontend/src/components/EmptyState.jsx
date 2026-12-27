import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({ title, detail, action = 'Create account', to = '/app/accounts/new' }) {
  return (
    <div className="empty-state">
      <div className="empty-orbit"><span /></div>
      <h3>{title}</h3>
      <p>{detail}</p>
      <Link className="button button-primary button-small" to={to}>{action}<ArrowUpRight size={15} /></Link>
    </div>
  )
}

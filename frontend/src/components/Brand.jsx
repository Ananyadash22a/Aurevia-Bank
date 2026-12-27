import { Landmark } from 'lucide-react'

export default function Brand({ light = false, compact = false }) {
  return (
    <span className={`brand ${light ? 'brand-light' : ''}`}>
      <span className="brand-mark"><Landmark size={19} strokeWidth={2.2} /></span>
      {!compact && <span className="brand-wordmark">AUREVIA<span>BANK</span></span>}
    </span>
  )
}

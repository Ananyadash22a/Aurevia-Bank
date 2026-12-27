import { motion } from 'framer-motion'
import Brand from './Brand'

export default function LoadingScreen() {
  return (
    <div className="loading-screen">
      <motion.div animate={{ opacity: [0.55, 1, 0.55], scale: [0.98, 1, 0.98] }}
        transition={{ duration: 1.7, repeat: Infinity }}>
        <Brand />
      </motion.div>
      <span className="loading-caption">Securing your banking experience</span>
    </div>
  )
}

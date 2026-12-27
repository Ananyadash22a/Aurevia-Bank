import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Globe2, LockKeyhole, MoveUpRight, Sparkles, WalletCards, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from '../components/Brand'

const features = [
  { icon: Zap, title: 'Money, moving at your pace', body: 'Everyday banking designed to feel effortless. Move between your accounts with just a few thoughtful clicks.' },
  { icon: LockKeyhole, title: 'Your world, kept yours', body: 'Privacy-first access, encrypted credentials, and security built into every step of your experience.' },
  { icon: Globe2, title: 'Room to go further', body: 'A clear view of your money, wherever your next chapter takes you. Your finances, all in one place.' },
]

export default function LandingPage() {
  return (
    <div className="landing">
      <div className="landing-glow landing-glow-one" /><div className="landing-glow landing-glow-two" />
      <header className="landing-nav">
        <Link to="/" aria-label="Aurevia home"><Brand light /></Link>
        <nav><a href="#experience">Experience</a><a href="#security">Security</a><a href="#about">Our promise</a></nav>
        <div className="landing-nav-actions"><Link className="nav-login" to="/login">Log in</Link><Link className="button button-primary button-nav" to="/register">Get started <ArrowRight size={16} /></Link></div>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <motion.div className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}>
              <span className="eyebrow-dot" /> A NEW PERSPECTIVE ON MONEY
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .15 }}>
              Banking beyond<br /><span>boundaries.</span>
            </motion.h1>
            <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .5 }}>
              Meet a more considered way to manage your money. Intuitive tools, thoughtful design, and a little more room to dream.
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .65 }}>
              <Link className="button button-primary button-large" to="/register">Open your account <ArrowRight size={17} /></Link>
              <a className="text-link" href="#experience">Discover Aurevia <MoveUpRight size={15} /></a>
            </motion.div>
            <motion.div className="hero-proof" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .85 }}>
              <div className="proof-avatars"><span>A</span><span>R</span><span>M</span></div>
              <p><strong>A better banking feeling.</strong><br />Made for the way you live today.</p>
            </motion.div>
          </div>
          <motion.div className="hero-visual" initial={{ opacity: 0, scale: .94, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .8, delay: .25 }}>
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="balance-card">
              <div className="balance-card-top"><Brand compact light /><span className="card-chip" /></div>
              <span className="card-label">YOUR BANKING, REIMAGINED</span><strong className="balance-figure">Clarity in<br />every move.</strong>
              <div className="balance-card-bottom"><span>Thoughtfully designed<br /><strong>AROUND YOU</strong></span><span className="card-wave">AUREVIA</span></div>
              <div className="card-shine" />
            </div>
            <motion.div className="floating-activity activity-in" animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }}>
              <span className="activity-icon incoming"><ArrowDownRight size={17} /></span><span><small>Your accounts</small><strong>In one clear view</strong></span><i>always</i>
            </motion.div>
            <motion.div className="floating-activity activity-out" animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity }}>
              <span className="activity-icon outgoing"><ArrowUpRight size={17} /></span><span><small>Security first</small><strong>Private by design</strong></span><i>always</i>
            </motion.div>
            <div className="visual-caption"><Sparkles size={14} /> A little more clarity, every day.</div>
          </motion.div>
        </section>
        <section className="trust-strip" id="about">
          <span>THOUGHTFUL BY DESIGN</span><span className="trust-divider" /><span><LockKeyhole size={15} /> Security at every step</span><span className="trust-divider" /><span><WalletCards size={16} /> Your money, in view</span><span className="trust-divider" /><span><Globe2 size={16} /> Ready for what's next</span>
        </section>
        <section id="experience" className="features-section">
          <div className="section-heading"><span className="eyebrow">THE AUREVIA DIFFERENCE</span><h2>More than money.<br /><span>Peace of mind.</span></h2><p>We believe banking should make life feel simpler, not more complicated.</p></div>
          <div className="feature-grid">{features.map(({ icon: Icon, title, body }, index) => (
            <motion.article className="feature-card" key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .1 }}>
              <span className="feature-icon"><Icon size={20} /></span><span className="feature-number">0{index + 1}</span><h3>{title}</h3><p>{body}</p><ArrowRight className="feature-arrow" size={17} />
            </motion.article>
          ))}</div>
        </section>
        <section id="security" className="security-band"><div className="security-shield"><LockKeyhole size={26} /></div><div><span className="eyebrow">BUILT AROUND YOU</span><h2>Confidence comes standard.</h2><p>Your account is protected with secure sign-in and encrypted credentials. The details stay in your hands.</p></div><Link to="/register" className="button button-outline">A more secure start <ArrowRight size={16} /></Link></section>
        <section className="final-cta"><span className="eyebrow"><Sparkles size={14} /> YOUR NEXT CHAPTER</span><h2>Make room for more.</h2><p>Start your Aurevia experience today.</p><Link className="button button-primary button-large" to="/register">Get started with Aurevia <ArrowRight size={17} /></Link></section>
      </main>
      <footer className="landing-footer"><Link to="/"><Brand light /></Link><span>Banking beyond boundaries.</span><span>Portfolio banking simulation. No real-money transfers.</span><span>© {new Date().getFullYear()} Aurevia Bank</span></footer>
    </div>
  )
}

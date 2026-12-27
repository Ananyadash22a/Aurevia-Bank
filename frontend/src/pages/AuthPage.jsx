import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import Brand from '../components/Brand'
import FormField from '../components/FormField'
import LoadingScreen from '../components/LoadingScreen'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function messageFor(error) {
  const data = error.response?.data
  if (data?.details) return Object.values(data.details).join('. ')
  return data?.error || error.message || 'Unable to complete your request.'
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, loading, establishSession } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [values, setValues] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})

  if (loading) return <LoadingScreen />
  if (user) return <Navigate to="/app" replace />

  const change = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (isRegister && !values.fullName.trim()) nextErrors.fullName = 'Please enter your full name.'
    if (isRegister && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = 'Enter a valid email address.'
    if (isRegister && !/^[+()\d\s-]{7,30}$/.test(values.phone)) nextErrors.phone = 'Enter a valid phone number.'
    if (values.password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (new TextEncoder().encode(values.password).length > 72) nextErrors.password = 'Password must be 72 bytes or fewer.'
    if (isRegister && values.password !== values.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login'
      const payload = isRegister
        ? { fullName: values.fullName.trim(), email: values.email.trim(), phone: values.phone.trim(), password: values.password }
        : { email: values.email.trim(), password: values.password }
      const { data } = await api.post(endpoint, payload)
      establishSession(data)
      toast.success(isRegister ? 'Welcome to Aurevia.' : `Welcome back, ${data.user.fullName.split(' ')[0]}.`)
      navigate('/app', { replace: true })
    } catch (error) {
      toast.error(messageFor(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-art">
        <Link to="/" className="auth-brand"><Brand light /></Link>
        <div className="auth-art-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> BANKING, REIMAGINED</span>
          <h1>Your money.<br /><span>Your momentum.</span></h1>
          <p>A more considered banking experience, designed around the life you're building.</p>
          <div className="auth-art-card"><span className="auth-card-icon"><LockKeyhole size={17} /></span><span><strong>Private by design</strong><small>Your information is protected at every step.</small></span><span className="auth-card-check">✓</span></div>
        </div>
        <span className="auth-art-footer">AUREVIA BANK <i>·</i> BANKING BEYOND BOUNDARIES</span>
        <div className="auth-orb auth-orb-one" /><div className="auth-orb auth-orb-two" />
      </div>
      <div className="auth-panel">
        <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link>
        <motion.div className="auth-form-wrap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}>
          <span className="auth-kicker">{isRegister ? 'YOUR NEXT CHAPTER STARTS HERE' : 'IT’S GOOD TO HAVE YOU BACK'}</span>
          <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="auth-subtitle">{isRegister ? 'A few details, and your Aurevia experience begins.' : 'Sign in to your Aurevia account to continue.'}</p>
          <form onSubmit={submit} className="auth-form">
            {isRegister && <FormField label="Full name" placeholder="e.g. Maya Sharma" autoComplete="name" value={values.fullName} onChange={change('fullName')} error={errors.fullName} />}
            <FormField label="Email address" type="email" placeholder="you@example.com" autoComplete="email" value={values.email} onChange={change('email')} error={errors.email} />
            {isRegister && <FormField label="Phone number" type="tel" placeholder="+91 98765 43210" autoComplete="tel" value={values.phone} onChange={change('phone')} error={errors.phone} />}
            <label className="form-field"><span>Password</span><div className={`password-input ${errors.password ? 'input-error' : ''}`}><input type={showPassword ? 'text' : 'password'} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} autoComplete={isRegister ? 'new-password' : 'current-password'} value={values.password} onChange={change('password')} /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{errors.password && <small className="field-error">{errors.password}</small>}</label>
            {isRegister && <FormField label="Confirm password" type="password" placeholder="Enter your password again" autoComplete="new-password" value={values.confirmPassword} onChange={change('confirmPassword')} error={errors.confirmPassword} />}
            <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? <span className="button-spinner" /> : <>{isRegister ? 'Create your account' : 'Sign in securely'} <ArrowRight size={17} /></>}</button>
          </form>
          <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Aurevia?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
          <p className="auth-legal"><LockKeyhole size={13} /> Your credentials are encrypted and never shared.</p>
        </motion.div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { ShieldAlert, User, Key } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/Button'

interface AuthShellProps {
  onSuccess: () => void
}

export default function AuthShell({ onSuccess }: AuthShellProps) {
  const { login, register, launchDemo } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const success = mode === 'login'
      ? await login(email, password)
      : await register(name || 'Investigator', email, password)

    setLoading(false)
    if (!success) {
      setError(mode === 'login' ? 'Invalid email or password.' : 'Registration failed. Email may already be in use.')
      return
    }
    onSuccess()
  }

  const handleDemo = async () => {
    setError('')
    setLoading(true)
    const success = await launchDemo()
    setLoading(false)
    if (!success) {
      setError('Unable to launch demo environment.')
      return
    }
    onSuccess()
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <div className="auth-brand">
          <ShieldAlert size={28} />
          <div>
            <p>IncidentZero</p>
            <strong>Secure investigation access</strong>
          </div>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="auth-field">
              <span>Name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Investigator" />
            </label>
          )}
          <label className="auth-field">
            <span>Email</span>
            <div className="input-with-icon"><User size={16} /><input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="investigator@incidentzero.io" type="email" /></div>
          </label>
          <label className="auth-field">
            <span>Password</span>
            <div className="input-with-icon"><Key size={16} /><input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" type="password" /></div>
          </label>
          <div className="auth-actions">
            <Button type="submit" variant="primary" disabled={loading}>{mode === 'login' ? 'Log in' : 'Create account'}</Button>
            <Button type="button" variant="secondary" onClick={handleDemo} disabled={loading}>Launch demo</Button>
          </div>
          {error && <div className="auth-error">{error}</div>}
        </form>
        <div className="auth-switch">
          {mode === 'login' ? (
            <p>Need access? <button type="button" onClick={() => setMode('register')}>Register</button></p>
          ) : (
            <p>Already have access? <button type="button" onClick={() => setMode('login')}>Login</button></p>
          )}
        </div>
      </div>
    </div>
  )
}

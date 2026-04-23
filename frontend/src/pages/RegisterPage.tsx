import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trophy, Linkedin, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { authService } from '@/services/authService'
import { useAuth } from '@/context/AuthContext'

const BLOCKED_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'protonmail.com',
  'mail.com', 'ymail.com', 'msn.com', 'googlemail.com',
])

function isPersonalEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase() ?? ''
  return BLOCKED_DOMAINS.has(domain)
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [form, setForm] = useState({
    email: '', password: '', fullName: '', company: '', jobTitle: '',
  })

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setForm(f => ({ ...f, [k]: value }))
    if (k === 'email') {
      setEmailError(value && isPersonalEmail(value)
        ? 'Please use a work email. Personal providers are not allowed.'
        : '')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isPersonalEmail(form.email)) {
      setEmailError('Please use a work email. Personal providers are not allowed.')
      return
    }
    setLoading(true)
    try {
      const res = await authService.register(form)
      login(res.accessToken, res.refreshToken, res.user)
      toast.success('Account created! Check your email to verify.')
      navigate('/matches')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Registration failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleLinkedIn = async () => {
    const redirectUri = `${window.location.origin}/auth/linkedin/callback`
    const url = await authService.getLinkedInAuthUrl(redirectUri)
    window.location.href = url
  }

  const fields = [
    { label: 'Full Name',   key: 'fullName',  type: 'text',     placeholder: 'Jane Doe',          required: true  },
    { label: 'Work Email',  key: 'email',     type: 'email',    placeholder: 'jane@company.com',   required: true  },
    { label: 'Password',    key: 'password',  type: 'password', placeholder: '8+ characters',      required: true  },
    { label: 'Company',     key: 'company',   type: 'text',     placeholder: 'Acme Corp',          required: false },
    { label: 'Job Title',   key: 'jobTitle',  type: 'text',     placeholder: 'Software Engineer', required: false },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden"
         style={{ background: '#030B1F' }}>
      <div className="absolute top-0 right-1/4 w-80 h-80 rounded-full opacity-15 blur-3xl pointer-events-none"
           style={{ background: '#00A651' }} />
      <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full opacity-15 blur-3xl pointer-events-none"
           style={{ background: '#C60B1E' }} />
      <div className="absolute inset-0 jersey-stripes pointer-events-none" />

      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-4"
               style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(0,166,81,0.3)' }}>
            <Trophy className="w-10 h-10 text-grass-500" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">Join the Game!</h1>
          <p className="text-slate-400 mt-1 text-sm">Use your professional credentials</p>
        </div>

        <div className="rounded-3xl border border-slate-700/50 overflow-hidden"
             style={{ background: 'linear-gradient(135deg, #0D1E48 0%, #071330 100%)' }}>
          <div className="h-1"
               style={{ background: 'linear-gradient(90deg, #00A651 0%, #0077C8 50%, #FFD700 100%)' }} />

          <div className="p-6">
            <button onClick={handleLinkedIn}
              className="w-full flex items-center justify-center gap-3 font-bold py-3.5 rounded-2xl text-white mb-4 transition-all"
              style={{ background: 'linear-gradient(135deg, #0077B5, #005e8e)', border: '1px solid rgba(0,119,181,0.5)' }}>
              <Linkedin className="w-5 h-5" />
              Sign up with LinkedIn
              <span className="ml-auto text-xs bg-white/10 px-2 py-0.5 rounded-full">Auto-fills company</span>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-700/60" />
              <span className="text-xs text-slate-500 font-medium">or work email</span>
              <div className="flex-1 h-px bg-slate-700/60" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {fields.map(({ label, key, type, placeholder, required }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                    {label}
                  </label>
                  <input
                    type={type} required={required}
                    value={form[key as keyof typeof form]}
                    onChange={set(key as keyof typeof form)}
                    placeholder={placeholder}
                    minLength={key === 'password' ? 8 : undefined}
                    className={`w-full px-4 py-2.5 rounded-xl text-white placeholder-slate-600 text-sm
                                focus:outline-none transition-all ${
                      key === 'email' && emailError
                        ? 'border-fire-600 focus:border-fire-400'
                        : 'focus:border-primary-500'
                    }`}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${key === 'email' && emailError ? '#C60B1E' : 'rgba(255,255,255,0.1)'}`,
                    }}
                  />
                  {key === 'email' && emailError && (
                    <p className="flex items-center gap-1 text-xs text-fire-400 mt-1">
                      <AlertCircle className="w-3 h-3" /> {emailError}
                    </p>
                  )}
                </div>
              ))}

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 font-bold py-3.5 rounded-2xl
                           text-pitch-950 transition-all disabled:opacity-60 mt-2"
                style={{ background: loading ? '#6b7280' : 'linear-gradient(135deg, #00A651, #0077C8)' }}>
                {loading
                  ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : '⚽'}
                {loading ? 'Creating…' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-bold">Sign in</Link>
        </p>
        <p className="text-center text-xs text-slate-600 mt-1">
          Personal email providers (Gmail, Outlook, etc.) are not permitted.
        </p>
      </div>
    </div>
  )
}

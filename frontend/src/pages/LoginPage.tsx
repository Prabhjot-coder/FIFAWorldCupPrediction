import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trophy, Linkedin, Mail, Lock, Eye, EyeOff, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { authService } from '@/services/authService'
import { useAuth } from '@/context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authService.login(email, password)
      login(res.accessToken, res.refreshToken, res.user)
      navigate('/matches')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Login failed'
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden"
         style={{ background: '#030B1F' }}>
      {/* Background glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
           style={{ background: '#0077C8' }} />
      <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none"
           style={{ background: '#FFD700' }} />
      <div className="absolute inset-0 jersey-stripes pointer-events-none" />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-4 border-glow-gold"
               style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(255,215,0,0.3)' }}>
            <Trophy className="w-10 h-10 text-gold-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">Welcome Back!</h1>
          <p className="text-slate-400 mt-1 text-sm">Sign in to your professional account</p>
        </div>

        <div className="rounded-3xl border border-slate-700/50 overflow-hidden card-lift"
             style={{ background: 'linear-gradient(135deg, #0D1E48 0%, #071330 100%)' }}>
          {/* Jersey collar stripe */}
          <div className="h-1"
               style={{ background: 'linear-gradient(90deg, #C60B1E 0%, #FFD700 33%, #0077C8 66%, #00A651 100%)' }} />

          <div className="p-6">
            {/* LinkedIn */}
            <button onClick={handleLinkedIn}
              className="w-full flex items-center justify-center gap-3 font-bold py-3.5 rounded-2xl
                         text-white transition-all border-glow-blue mb-4"
              style={{ background: 'linear-gradient(135deg, #0077B5, #005e8e)', border: '1px solid rgba(0,119,181,0.5)' }}>
              <Linkedin className="w-5 h-5" />
              Continue with LinkedIn
              <span className="ml-auto text-xs bg-white/10 px-2 py-0.5 rounded-full">Recommended</span>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-700/60" />
              <span className="text-xs text-slate-500 font-medium">or work email</span>
              <div className="flex-1 h-px bg-slate-700/60" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="email" required value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-slate-600 text-sm
                               focus:outline-none focus:border-primary-500 transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type={showPw ? 'text' : 'password'} required value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 rounded-xl text-white placeholder-slate-600 text-sm
                               focus:outline-none focus:border-primary-500 transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 font-bold py-3.5 rounded-2xl
                           text-pitch-950 transition-all disabled:opacity-60 border-glow-gold"
                style={{ background: loading ? '#6b7280' : 'linear-gradient(135deg, #FFD700, #f97316)' }}>
                {loading ? (
                  <span className="w-5 h-5 border-2 border-pitch-950/30 border-t-pitch-950 rounded-full animate-spin" />
                ) : <Star className="w-4 h-4" />}
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          No account?{' '}
          <Link to="/register" className="text-gold-400 hover:text-gold-300 font-bold">
            Join the game →
          </Link>
        </p>
        <p className="text-center text-xs text-slate-600 mt-2">
          Professional accounts only · Non-gambling platform
        </p>
      </div>
    </div>
  )
}

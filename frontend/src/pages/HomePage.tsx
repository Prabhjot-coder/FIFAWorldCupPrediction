import { Link } from 'react-router-dom'
import { Trophy, Target, Users, Building2, ChevronRight, Zap, Star, Shield } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen" style={{ background: '#030B1F' }}>

      {/* Hero — stadium atmosphere */}
      <div className="relative overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="absolute inset-0 jersey-stripes" />
        {/* Pitch lines at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pitch-lines opacity-60" />

        {/* Floating country-colour blobs */}
        <div className="absolute top-10 left-10 w-40 h-40 rounded-full opacity-10 blur-3xl"
             style={{ background: '#FFD700' }} />
        <div className="absolute top-20 right-16 w-52 h-52 rounded-full opacity-10 blur-3xl"
             style={{ background: '#0077C8' }} />
        <div className="absolute bottom-10 left-1/3 w-36 h-36 rounded-full opacity-10 blur-3xl"
             style={{ background: '#C60B1E' }} />

        <div className="relative max-w-3xl mx-auto px-4 pt-16 pb-20 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-pitch-800/80 border border-primary-600/40 text-primary-400
                          text-xs font-semibold px-4 py-1.5 rounded-full mb-6 backdrop-blur border-glow-blue">
            <span className="w-1.5 h-1.5 rounded-full bg-grass-500 animate-pulse-slow" />
            OFFICIAL PREDICTION GAME · 2026
          </div>

          {/* Trophy icon */}
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto
                            border-glow-gold"
                 style={{
                   background: 'linear-gradient(135deg, #0D1E48 0%, #071330 100%)',
                   border: '1px solid rgba(255,215,0,0.3)',
                 }}>
              <Trophy className="w-12 h-12 text-gold-400" />
            </div>
            {/* Orbiting dots */}
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-fire-600 border-2 border-pitch-950 animate-bounce-slow" />
            <span className="absolute -bottom-1 -left-1 w-3 h-3 rounded-full bg-grass-600 border-2 border-pitch-950" />
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight tracking-tight mb-4">
            <span className="text-white">FIFA World Cup</span>
            <br />
            <span className="text-gradient-gold">2026 Predictions</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed mb-8">
            Predict all <strong className="text-white">104 matches</strong>. Earn points.
            Represent your company on the global stage.
          </p>

          {isAuthenticated ? (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/matches"
                className="group flex items-center justify-center gap-2 font-bold text-base px-8 py-4 rounded-2xl
                           text-white transition-all duration-200 border-glow-blue"
                style={{ background: 'linear-gradient(135deg, #0077C8, #005fa3)' }}>
                <Zap className="w-5 h-5 text-gold-400" />
                Make Predictions
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/leaderboard"
                className="flex items-center justify-center gap-2 font-bold text-base px-8 py-4 rounded-2xl
                           text-white border border-slate-600 hover:border-primary-500 transition-all duration-200"
                style={{ background: 'rgba(13,30,72,0.7)' }}>
                <Trophy className="w-4 h-4 text-gold-400" />
                Rankings
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/register"
                className="group flex items-center justify-center gap-2 font-bold text-base px-8 py-4 rounded-2xl
                           text-white transition-all duration-200 border-glow-gold"
                style={{ background: 'linear-gradient(135deg, #FFD700, #f97316)', color: '#030B1F' }}>
                <Star className="w-5 h-5" />
                Join Free
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login"
                className="flex items-center justify-center gap-2 font-bold text-base px-8 py-4 rounded-2xl
                           text-white border border-slate-600 hover:border-primary-500 transition-all"
                style={{ background: 'rgba(13,30,72,0.7)' }}>
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Scoring System — jersey number style */}
      <div className="max-w-2xl mx-auto px-4 -mt-4 mb-6">
        <div className="rounded-3xl border border-slate-700/50 overflow-hidden card"
             style={{ background: 'linear-gradient(135deg, #0D1E48 0%, #071330 100%)' }}>
          <div className="px-5 pt-5 pb-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Scoring System</p>
          </div>
          <div className="grid grid-cols-3 gap-0 divide-x divide-slate-700/50">
            {[
              { pts: '5', label: 'Exact Score', sub: 'Perfect prediction', color: '#FFD700', glow: 'border-glow-gold', bg: 'rgba(255,215,0,0.07)' },
              { pts: '3', label: 'Correct Diff', sub: 'Right margin', color: '#0EA5E9', glow: 'border-glow-blue', bg: 'rgba(14,165,233,0.07)' },
              { pts: '1', label: 'Correct Winner', sub: 'Right result', color: '#00A651', glow: 'border-glow-green', bg: 'rgba(0,166,81,0.07)' },
            ].map(({ pts, label, sub, color, bg }) => (
              <div key={label} className="p-5 text-center jersey-stripes" style={{ background: bg }}>
                <div className="text-5xl font-extrabold leading-none mb-1" style={{ color }}>{pts}</div>
                <div className="text-xs font-bold text-white">{label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="max-w-2xl mx-auto px-4 pb-10">
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              icon: Target, title: '104 Matches', desc: 'Group stage through Final',
              color: '#0077C8', border: 'rgba(0,119,200,0.3)', bg: 'rgba(0,119,200,0.08)',
            },
            {
              icon: Users, title: 'Global Ranking', desc: 'Compete with all players',
              color: '#00A651', border: 'rgba(0,166,81,0.3)', bg: 'rgba(0,166,81,0.08)',
            },
            {
              icon: Building2, title: 'Company Board', desc: 'Represent your employer',
              color: '#FFD700', border: 'rgba(255,215,0,0.3)', bg: 'rgba(255,215,0,0.06)',
            },
            {
              icon: Shield, title: 'LinkedIn Login', desc: 'Auto-detects your company',
              color: '#f97316', border: 'rgba(249,115,22,0.3)', bg: 'rgba(249,115,22,0.06)',
            },
          ].map(({ icon: Icon, title, desc, color, border, bg }) => (
            <div key={title} className="card-lift rounded-2xl p-4 border jersey-stripes"
                 style={{ background: bg, borderColor: border }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                   style={{ background: `${color}22`, border: `1px solid ${color}44` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <h3 className="font-bold text-sm text-white">{title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
            </div>
          ))}
        </div>

        {/* Tournament nations strip */}
        <div className="mt-6 flex items-center justify-center gap-2 flex-wrap">
          {['🇧🇷', '🇦🇷', '🇫🇷', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', '🇩🇪', '🇪🇸', '🇵🇹', '🇳🇱', '🇯🇵', '🇲🇽', '🇺🇸', '🇨🇦'].map(flag => (
            <span key={flag} className="text-2xl">{flag}</span>
          ))}
          <span className="text-xs text-slate-500 ml-1">+ 36 more</span>
        </div>

        <p className="text-center text-xs text-slate-600 mt-5">
          Non-gambling · No money involved · Professional accounts only
        </p>
      </div>
    </div>
  )
}

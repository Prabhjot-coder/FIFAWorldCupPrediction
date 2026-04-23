import { Link, NavLink } from 'react-router-dom'
import { Trophy, LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import clsx from 'clsx'

const navLinks = [
  { to: '/matches',        label: 'Matches' },
  { to: '/leaderboard',   label: 'Leaderboard' },
  { to: '/my-predictions', label: 'My Picks' },
]

export default function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md border-b border-slate-700/40"
            style={{ background: 'rgba(3,11,31,0.92)' }}>
      {/* Top colour stripe — jersey collar effect */}
      <div className="h-0.5 w-full"
           style={{ background: 'linear-gradient(90deg, #C60B1E, #FFD700, #0077C8, #00A651, #C60B1E)' }} />

      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg tracking-tight">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #FFD700, #f97316)' }}>
            <Trophy className="w-4 h-4 text-pitch-950" />
          </div>
          <span className="text-white">WorldCup</span>
          <span className="text-gradient-gold">2026</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'text-white border-glow-blue'
                    : 'text-slate-400 hover:text-white hover:bg-pitch-800/60',
                )
              }
              style={({ isActive }) => isActive
                ? { background: 'rgba(0,119,200,0.15)', border: '1px solid rgba(0,119,200,0.4)' }
                : {}
              }>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right: user / sign-in */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link to="/profile" className="flex items-center gap-2 group">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-500/50" />
                ) : (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-pitch-950"
                       style={{ background: 'linear-gradient(135deg, #FFD700, #f97316)' }}>
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-white leading-tight max-w-[110px] truncate">
                    {user.fullName}
                  </p>
                  <p className="text-xs text-slate-500 leading-tight truncate max-w-[110px]">
                    {user.totalPoints} pts
                  </p>
                </div>
              </Link>
              <button onClick={logout} title="Sign out"
                className="p-2 text-slate-400 hover:text-fire-400 transition-colors rounded-lg hover:bg-fire-600/10">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link to="/login"
              className="text-sm font-bold px-5 py-2 rounded-xl text-white transition-all border-glow-blue"
              style={{ background: 'linear-gradient(135deg, #0077C8, #005fa3)', border: '1px solid rgba(0,119,200,0.4)' }}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

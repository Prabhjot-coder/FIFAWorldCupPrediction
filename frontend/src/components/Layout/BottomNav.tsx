import { NavLink } from 'react-router-dom'
import { Home, Calendar, Trophy, Target } from 'lucide-react'
import clsx from 'clsx'

const links = [
  { to: '/',               icon: Home,     label: 'Home'    },
  { to: '/matches',        icon: Calendar, label: 'Matches' },
  { to: '/my-predictions', icon: Target,   label: 'My Picks'},
  { to: '/leaderboard',   icon: Trophy,   label: 'Rankings'},
]

export default function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-slate-700/40 backdrop-blur-md"
         style={{ background: 'rgba(3,11,31,0.95)' }}>
      {/* Jersey collar strip */}
      <div className="h-px w-full"
           style={{ background: 'linear-gradient(90deg, #C60B1E, #FFD700, #0077C8, #00A651, #C60B1E)' }} />

      <div className="grid grid-cols-4 h-16">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              clsx('flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-all',
                isActive ? 'text-gold-400' : 'text-slate-500 hover:text-slate-300')
            }>
            {({ isActive }) => (
              <>
                <div className={clsx('p-1.5 rounded-xl transition-all',
                  isActive && 'bg-primary-600/20 border-glow-blue')}
                     style={isActive ? { border: '1px solid rgba(0,119,200,0.4)' } : {}}>
                  <Icon className="w-5 h-5" />
                </div>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

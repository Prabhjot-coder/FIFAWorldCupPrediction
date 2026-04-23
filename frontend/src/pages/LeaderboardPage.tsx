import { useState } from 'react'
import { Users, Building2 } from 'lucide-react'
import IndividualLeaderboard from '@/components/Leaderboard/IndividualLeaderboard'
import CompanyLeaderboard from '@/components/Leaderboard/CompanyLeaderboard'

type Tab = 'individual' | 'company'

export default function LeaderboardPage() {
  const [tab, setTab] = useState<Tab>('individual')

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
             style={{ background: 'linear-gradient(135deg, #FFD700, #f97316)', boxShadow: '0 0 24px rgba(255,215,0,0.25)' }}>
          <span className="text-2xl">🏆</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Leaderboard</h1>
        <p className="text-slate-500 text-sm mt-1">Who's the prediction champion?</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 rounded-2xl mb-5"
           style={{ background: 'rgba(13,30,72,0.8)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <TabBtn
          icon={Users}
          label="Individual"
          emoji="⚽"
          active={tab === 'individual'}
          onClick={() => setTab('individual')}
          activeGradient="linear-gradient(135deg, #FFD700, #f97316)"
        />
        <TabBtn
          icon={Building2}
          label="Companies"
          emoji="🏢"
          active={tab === 'company'}
          onClick={() => setTab('company')}
          activeGradient="linear-gradient(135deg, #0077C8, #005fa3)"
        />
      </div>

      {tab === 'individual' ? <IndividualLeaderboard /> : <CompanyLeaderboard />}
    </div>
  )
}

function TabBtn({ icon: Icon, label, emoji, active, onClick, activeGradient }: {
  icon: React.ElementType; label: string; emoji: string; active: boolean
  onClick: () => void; activeGradient: string
}) {
  return (
    <button onClick={onClick}
      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all"
      style={active ? {
        background: activeGradient,
        color: '#fff',
        boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
      } : {
        color: '#64748b',
      }}>
      <span>{emoji}</span>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  )
}

import { useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { leaderboardService } from '@/services/leaderboardService'
import { useAuth } from '@/context/AuthContext'

const COMPANY_COLORS = [
  'linear-gradient(135deg, #0077C8, #005fa3)',
  'linear-gradient(135deg, #00A651, #008340)',
  'linear-gradient(135deg, #C60B1E, #9b0717)',
  'linear-gradient(135deg, #7c3aed, #5b21b6)',
  'linear-gradient(135deg, #f97316, #ea580c)',
  'linear-gradient(135deg, #0891b2, #0e7490)',
  'linear-gradient(135deg, #db2777, #be185d)',
  'linear-gradient(135deg, #65a30d, #4d7c0f)',
]

export default function CompanyLeaderboard() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', 'company'],
    queryFn: () => leaderboardService.getCompany(1, 100),
    refetchInterval: 60_000,
  })

  if (isLoading) return <Skeleton />

  const entries = data?.entries ?? []

  if (entries.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="text-4xl block mb-3">🏢</span>
        <p className="text-slate-500">No companies ranked yet. Be the first from your company!</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, idx) => {
        const isMyCompany = user?.company?.toLowerCase() === entry.companyName.toLowerCase()
        const colorGradient = COMPANY_COLORS[idx % COMPANY_COLORS.length]

        return (
          <div key={entry.companyName}
            className={clsx('flex items-center gap-3 p-3 rounded-2xl border transition-all')}
            style={{
              background: isMyCompany
                ? 'linear-gradient(135deg, rgba(0,119,200,0.12), rgba(0,95,163,0.08))'
                : idx < 3
                  ? 'linear-gradient(135deg, #0D1E48, #071330)'
                  : 'rgba(13,30,72,0.5)',
              border: isMyCompany
                ? '1px solid rgba(0,119,200,0.35)'
                : idx < 3
                  ? '1px solid rgba(255,255,255,0.08)'
                  : '1px solid rgba(255,255,255,0.04)',
            }}>
            <RankBadge rank={entry.rank} />

            {/* Company logo placeholder */}
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm font-extrabold text-white"
                 style={{ background: colorGradient }}>
              {entry.companyName.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-white truncate">
                {entry.companyName}
                {isMyCompany && (
                  <span className="ml-1.5 text-xs font-normal text-primary-400">(yours)</span>
                )}
              </p>
              <p className="text-xs text-slate-500">
                {entry.memberCount} members · avg <span className="text-grass-400 font-medium">{entry.averagePoints} pts</span>
              </p>
            </div>

            <div className="text-right shrink-0">
              <div className="font-extrabold text-lg leading-none"
                   style={{ color: entry.rank === 1 ? '#FFD700' : '#fff' }}>
                {entry.totalPoints}
              </div>
              <div className="text-xs text-slate-600">total pts</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return (
    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-lg"
         style={{ background: 'linear-gradient(135deg, #FFD700, #f97316)', boxShadow: '0 0 12px rgba(255,215,0,0.4)' }}>
      🥇
    </div>
  )
  if (rank === 2) return (
    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-lg"
         style={{ background: 'linear-gradient(135deg, #e2e8f0, #94a3b8)' }}>
      🥈
    </div>
  )
  if (rank === 3) return (
    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-lg"
         style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
      🥉
    </div>
  )
  return (
    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-extrabold text-slate-500"
         style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.06)' }}>
      {rank}
    </div>
  )
}

function Skeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-16 rounded-2xl animate-pulse"
             style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(255,255,255,0.04)' }} />
      ))}
    </div>
  )
}

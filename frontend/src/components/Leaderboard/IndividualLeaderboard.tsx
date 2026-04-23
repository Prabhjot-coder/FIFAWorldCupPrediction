import { useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { leaderboardService } from '@/services/leaderboardService'
import { useAuth } from '@/context/AuthContext'

export default function IndividualLeaderboard() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', 'individual'],
    queryFn: () => leaderboardService.getIndividual(1, 100),
    refetchInterval: 60_000,
  })

  if (isLoading) return <LeaderboardSkeleton />

  const entries = data?.entries ?? []

  return (
    <div>
      {data?.currentUserRank && (
        <div className="mb-4 rounded-2xl px-4 py-3 flex items-center justify-between"
             style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)' }}>
          <div>
            <span className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Your Rank</span>
            <p className="text-xl font-extrabold" style={{ color: '#FFD700' }}>
              #{data.currentUserRank}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Out of</span>
            <p className="text-xl font-extrabold text-white">{data.total}</p>
          </div>
          <div className="text-2xl">⚽</div>
        </div>
      )}

      <div className="space-y-2">
        {entries.map((entry, idx) => (
          <div key={entry.userId}
            className={clsx('flex items-center gap-3 p-3 rounded-2xl border transition-all')}
            style={{
              background: entry.userId === user?.id
                ? 'linear-gradient(135deg, rgba(255,215,0,0.1), rgba(249,115,22,0.08))'
                : idx < 3
                  ? 'linear-gradient(135deg, #0D1E48, #071330)'
                  : 'rgba(13,30,72,0.5)',
              border: entry.userId === user?.id
                ? '1px solid rgba(255,215,0,0.3)'
                : idx < 3
                  ? '1px solid rgba(255,255,255,0.08)'
                  : '1px solid rgba(255,255,255,0.04)',
            }}>
            <RankBadge rank={entry.rank} />

            {/* Avatar */}
            {entry.avatarUrl ? (
              <img src={entry.avatarUrl} alt={entry.fullName}
                className="w-9 h-9 rounded-full object-cover shrink-0"
                style={{ outline: entry.rank <= 3 ? '2px solid #FFD700' : 'none' }} />
            ) : (
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-extrabold text-pitch-950 shrink-0"
                   style={{ background: entry.rank === 1 ? 'linear-gradient(135deg, #FFD700, #f97316)'
                                       : entry.rank === 2 ? 'linear-gradient(135deg, #e2e8f0, #94a3b8)'
                                       : entry.rank === 3 ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                       : 'linear-gradient(135deg, #334155, #1e293b)' }}>
                <span style={{ color: entry.rank <= 3 ? '#030B1F' : '#94a3b8' }}>
                  {entry.fullName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-white truncate">
                {entry.fullName}
                {entry.userId === user?.id && (
                  <span className="ml-1.5 text-xs font-normal" style={{ color: '#FFD700' }}>(you)</span>
                )}
              </p>
              {entry.company && (
                <p className="text-xs text-slate-500 truncate">{entry.company}</p>
              )}
            </div>

            <div className="text-right shrink-0">
              <div className="font-extrabold text-lg leading-none"
                   style={{ color: entry.rank === 1 ? '#FFD700' : entry.rank <= 3 ? '#e2e8f0' : '#fff' }}>
                {entry.totalPoints}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{entry.predictionsCount} picks</div>
            </div>
          </div>
        ))}
      </div>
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

function LeaderboardSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-16 rounded-2xl animate-pulse"
             style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(255,255,255,0.04)' }} />
      ))}
    </div>
  )
}

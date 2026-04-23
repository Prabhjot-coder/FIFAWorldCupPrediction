import { useQuery } from '@tanstack/react-query'
import { predictionService } from '@/services/predictionService'
import { useAuth } from '@/context/AuthContext'
import { Target, Star, CheckCircle2, Lock } from 'lucide-react'
import { format } from 'date-fns'

export default function MyPredictionsPage() {
  const { user } = useAuth()
  const { data: predictions, isLoading } = useQuery({
    queryKey: ['predictions', 'mine'],
    queryFn: predictionService.getMyPredictions,
  })

  const scored      = predictions?.filter(p => p.pointsAwarded !== null) ?? []
  const exactScores = scored.filter(p => p.pointsAwarded === 5).length

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
             style={{ background: 'linear-gradient(135deg, #00A651, #008340)' }}>
          <Target className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">My Predictions</h1>
      </div>
      <p className="text-slate-500 text-sm mb-5 ml-12">Track your picks and points earned.</p>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard
          icon={Target}
          label="Total Points"
          value={user?.totalPoints ?? 0}
          gradient="linear-gradient(135deg, #0077C8, #005fa3)"
          glow="rgba(0,119,200,0.3)"
        />
        <StatCard
          icon={Star}
          label="Exact Scores"
          value={exactScores}
          gradient="linear-gradient(135deg, #FFD700, #f97316)"
          glow="rgba(255,215,0,0.3)"
        />
        <StatCard
          icon={CheckCircle2}
          label="Scored"
          value={scored.length}
          gradient="linear-gradient(135deg, #00A651, #008340)"
          glow="rgba(0,166,81,0.3)"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl animate-pulse"
                 style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(255,255,255,0.04)' }} />
          ))}
        </div>
      ) : predictions?.length === 0 ? (
        <div className="text-center py-16">
          <span className="text-5xl block mb-3">⚽</span>
          <p className="text-slate-500 font-medium">No predictions yet.</p>
          <p className="text-slate-600 text-sm mt-1">Head to Matches to start picking!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {predictions?.map((pred) => {
            const pts = pred.pointsAwarded
            return (
              <div key={pred.id}
                className="flex items-center gap-3 p-3.5 rounded-2xl border transition-all"
                style={{
                  background: pts === 5
                    ? 'linear-gradient(135deg, rgba(255,215,0,0.07), rgba(249,115,22,0.05))'
                    : pts !== null && pts > 0
                      ? 'linear-gradient(135deg, rgba(0,166,81,0.07), rgba(0,131,64,0.05))'
                      : 'rgba(13,30,72,0.6)',
                  border: pts === 5
                    ? '1px solid rgba(255,215,0,0.2)'
                    : pts !== null && pts > 0
                      ? '1px solid rgba(0,166,81,0.2)'
                      : '1px solid rgba(255,255,255,0.05)',
                }}>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {pred.match ? `${pred.match.homeTeam} vs ${pred.match.awayTeam}` : 'Match'}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs text-slate-500">
                      {pred.match ? format(new Date(pred.match.kickoffUtc), 'dd MMM · HH:mm') : ''}
                    </p>
                    <span className="text-xs text-slate-600">·</span>
                    <span className="text-xs font-semibold" style={{ color: '#94a3b8' }}>
                      Pick: {pred.predictedHomeScore}–{pred.predictedAwayScore}
                    </span>
                  </div>
                </div>

                {pts !== null ? (
                  <div className="shrink-0 flex flex-col items-center justify-center px-3 py-1.5 rounded-xl"
                       style={{
                         background: pts === 5 ? 'rgba(255,215,0,0.15)'
                                    : pts > 0  ? 'rgba(0,166,81,0.15)'
                                               : 'rgba(100,116,139,0.1)',
                       }}>
                    <span className="font-extrabold text-xl leading-none"
                          style={{ color: pts === 5 ? '#FFD700' : pts > 0 ? '#4ade80' : '#64748b' }}>
                      {pts}
                    </span>
                    <span className="text-xs font-semibold"
                          style={{ color: pts === 5 ? '#f59e0b' : pts > 0 ? '#16a34a' : '#475569' }}>
                      pts
                    </span>
                  </div>
                ) : (
                  <div className="shrink-0 flex items-center gap-1 text-xs text-slate-600 font-medium">
                    <Lock className="w-3 h-3" />
                    Pending
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, gradient, glow }: {
  icon: React.ElementType; label: string; value: number
  gradient: string; glow: string
}) {
  return (
    <div className="rounded-2xl p-4 text-center overflow-hidden relative"
         style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: gradient }} />
      <div className="inline-flex p-2 rounded-xl mb-2"
           style={{ background: gradient, boxShadow: `0 0 12px ${glow}` }}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="text-2xl font-extrabold text-white leading-none">{value}</div>
      <div className="text-xs text-slate-500 mt-1 font-medium">{label}</div>
    </div>
  )
}

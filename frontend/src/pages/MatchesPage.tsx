import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { matchService } from '@/services/matchService'
import MatchCard from '@/components/Matches/MatchCard'

const STAGES = ['All', 'Group Stage', 'Round of 32', 'Round of 16', 'Quarter-finals', 'Semi-finals', 'Final']
const STATUS_FILTERS = ['All', 'Scheduled', 'Live', 'Finished']

const STATUS_COLORS: Record<string, { active: string; dot?: string }> = {
  All:       { active: 'linear-gradient(135deg, #0077C8, #005fa3)' },
  Scheduled: { active: 'linear-gradient(135deg, #475569, #334155)' },
  Live:      { active: 'linear-gradient(135deg, #C60B1E, #9b0717)', dot: '#ff6b6b' },
  Finished:  { active: 'linear-gradient(135deg, #00A651, #008340)' },
}

export default function MatchesPage() {
  const [stage, setStage] = useState('All')
  const [status, setStatus] = useState('All')

  const { data, isLoading } = useQuery({
    queryKey: ['matches', stage, status],
    queryFn: () => matchService.getMatches({
      stage: stage === 'All' ? undefined : stage,
      status: status === 'All' ? undefined : status,
      pageSize: 50,
    }),
    refetchInterval: 30_000,
  })

  return (
    <div className="min-h-screen" style={{ background: '#030B1F' }}>
      {/* Stadium scoreboard header */}
      <div className="relative overflow-hidden"
           style={{ background: 'linear-gradient(180deg, #0D1E48 0%, #071330 100%)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Diagonal stripes */}
        <div className="absolute inset-0 opacity-5 pointer-events-none"
             style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)', backgroundSize: '20px 20px' }} />
        {/* Color bar */}
        <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #C60B1E, #FFD700, #0077C8, #00A651, #C60B1E)' }} />
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-3xl">⚽</span>
                <h1 className="text-3xl font-black text-white tracking-tight">Match Predictions</h1>
              </div>
              <p className="text-slate-400 text-sm">
                Submit your score prediction before kickoff to earn points
              </p>
            </div>
            {/* Scoring legend */}
            <div className="flex gap-3 shrink-0">
              {[
                { pts: '5', label: 'Exact Score', color: '#FFD700' },
                { pts: '3', label: 'Goal Diff', color: '#00A651' },
                { pts: '1', label: 'Correct Winner', color: '#0077C8' },
              ].map(({ pts, label, color }) => (
                <div key={pts} className="text-center px-3 py-2 rounded-xl"
                     style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                  <div className="text-xl font-black" style={{ color }}>{pts}</div>
                  <div className="text-[10px] font-semibold text-slate-400 mt-0.5 whitespace-nowrap">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filters + list */}
      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Filters */}
        <div className="space-y-2.5 mb-6">
          <FilterChips label="Stage" options={STAGES} value={stage} onChange={setStage} />
          <StatusChips value={status} onChange={setStatus} />
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 rounded-2xl animate-pulse"
                   style={{ background: 'linear-gradient(135deg, #0D1E48, #071330)', border: '1px solid rgba(255,255,255,0.06)' }} />
            ))}
          </div>
        ) : data?.matches.length === 0 ? (
          <div className="text-center py-24 text-slate-500">
            <span className="text-5xl block mb-4">⚽</span>
            <p className="font-semibold text-lg">No matches found</p>
            <p className="text-sm mt-1">Try a different stage or status filter</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {data?.matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function FilterChips({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-xs font-bold text-slate-500 shrink-0 uppercase tracking-widest w-14">{label}</span>
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)}
          className="shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all"
          style={value === opt ? {
            background: 'linear-gradient(135deg, #0D1E48, #1a3a6e)',
            border: '1px solid rgba(0,119,200,0.6)',
            color: '#fff',
          } : {
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b',
          }}>
          {opt}
        </button>
      ))}
    </div>
  )
}

function StatusChips({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-xs font-bold text-slate-500 shrink-0 uppercase tracking-widest w-14">Status</span>
      {STATUS_FILTERS.map((opt) => {
        const cfg = STATUS_COLORS[opt] ?? STATUS_COLORS['All']
        const isActive = value === opt
        return (
          <button key={opt} onClick={() => onChange(opt)}
            className="shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5"
            style={isActive ? {
              background: cfg.active, border: '1px solid transparent', color: '#fff',
            } : {
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748b',
            }}>
            {opt === 'Live' && isActive && (
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: cfg.dot }} />
            )}
            {opt}
          </button>
        )
      })}
    </div>
  )
}

import { useState } from 'react'
import { format } from 'date-fns'
import { Lock, Clock, CheckCircle, Zap } from 'lucide-react'
import type { Match } from '@/types'
import { predictionService } from '@/services/predictionService'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

interface Props { match: Match }

const TEAM_COLORS: Record<string, [string, string]> = {
  BRA: ['#009C3B', '#FFD700'], ARG: ['#74ACDF', '#FFFFFF'],
  FRA: ['#002395', '#ED2939'], GER: ['#333333', '#FFFFFF'],
  ENG: ['#CF081F', '#FFFFFF'], ESP: ['#C60B1E', '#FFD700'],
  POR: ['#C60B1E', '#006600'], ITA: ['#003DA5', '#FFFFFF'],
  NED: ['#FF6600', '#003DA5'], BEL: ['#C60B1E', '#FFD700'],
  URU: ['#74ACDF', '#FFFFFF'], MEX: ['#006847', '#CE1126'],
  USA: ['#002868', '#BF0A30'], JPN: ['#003087', '#FFFFFF'],
  KOR: ['#C60B1E', '#003087'], MAR: ['#C60B1E', '#006233'],
  SEN: ['#00853F', '#FDEF42'], CRO: ['#C60B1E', '#FFFFFF'],
  SUI: ['#FF0000', '#FFFFFF'], DEN: ['#C60B1E', '#FFFFFF'],
  AUS: ['#00843D', '#FFD700'], CAN: ['#FF0000', '#FFFFFF'],
  ECU: ['#FFD100', '#003DA5'], POL: ['#DC143C', '#FFFFFF'],
  GHA: ['#006B3F', '#FCD116'], CMR: ['#007A5E', '#CE1126'],
  TUN: ['#E70013', '#FFFFFF'], NGA: ['#008751', '#FFFFFF'],
  QAT: ['#8D1B3D', '#FFFFFF'], SAU: ['#006C35', '#FFFFFF'],
  IRN: ['#239F40', '#DA0000'], SRB: ['#C6363C', '#003DA5'],
  WAL: ['#C8102E', '#005B85'], SCO: ['#003DA5', '#FFFFFF'],
  PAN: ['#DA121A', '#003DA5'], HND: ['#0038A8', '#FFFFFF'],
}

const FALLBACK_PALETTE: [string, string][] = [
  ['#0077C8', '#38bdf8'], ['#C60B1E', '#f87171'], ['#7c3aed', '#c084fc'],
  ['#f97316', '#fed7aa'], ['#00A651', '#86efac'], ['#db2777', '#f9a8d4'],
  ['#0891b2', '#67e8f9'], ['#d97706', '#fde68a'],
]

function getTeamColors(code: string | null, name: string): [string, string] {
  if (code && TEAM_COLORS[code]) return TEAM_COLORS[code]
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffffffff
  return FALLBACK_PALETTE[Math.abs(h) % FALLBACK_PALETTE.length]
}

const STATUS_META: Record<Match['status'], { label: string; color: string }> = {
  Scheduled: { label: 'Upcoming', color: '#64748b' },
  Live:       { label: '⬤ LIVE',  color: '#ff4444'  },
  Finished:   { label: 'Final',   color: '#4ade80'   },
  Postponed:  { label: 'Delayed', color: '#fbbf24'   },
  Cancelled:  { label: 'Off',     color: '#475569'   },
}

export default function MatchCard({ match }: Props) {
  const qc = useQueryClient()
  const [home, setHome] = useState(match.userPrediction?.predictedHomeScore?.toString() ?? '')
  const [away, setAway] = useState(match.userPrediction?.predictedAwayScore?.toString() ?? '')
  const [saving, setSaving] = useState(false)

  const isLocked   = match.isPredictionLocked || match.status !== 'Scheduled'
  const isLive     = match.status === 'Live'
  const isFinished = match.status === 'Finished'
  const deadline   = new Date(match.predictionDeadlineUtc)
  const kickoff    = new Date(match.kickoffUtc)
  const status     = STATUS_META[match.status]

  const [hPrimary, hAccent] = getTeamColors(match.homeTeamCode, match.homeTeam)
  const [aPrimary, aAccent] = getTeamColors(match.awayTeamCode, match.awayTeam)

  const save = async () => {
    const h = parseInt(home), a = parseInt(away)
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0 || h > 20 || a > 20) {
      toast.error('Please enter valid scores (0–20)'); return
    }
    setSaving(true)
    try {
      await predictionService.upsertPrediction(match.id, h, a)
      await qc.invalidateQueries({ queryKey: ['matches'] })
      toast.success('Prediction saved!')
    } catch { toast.error('Failed to save prediction') }
    finally { setSaving(false) }
  }

  const stageLabel = match.group
    ? `Group ${match.group}`
    : match.stage

  return (
    <div className="rounded-2xl overflow-hidden transition-all"
         style={{
           border: isLive ? '1px solid rgba(255,68,68,0.55)' : '1px solid rgba(255,255,255,0.08)',
           boxShadow: isLive ? '0 0 28px rgba(255,68,68,0.15)' : '0 4px 24px rgba(0,0,0,0.4)',
         }}>

      {/* ── JERSEY HALVES ── */}
      <div className="relative flex" style={{ minHeight: 180 }}>

        {/* Home jersey */}
        <div className="flex-1 relative overflow-hidden flex flex-col items-center justify-center gap-3 py-6 px-4"
             style={{ background: `linear-gradient(150deg, ${hPrimary}ee 0%, ${hPrimary}aa 100%)` }}>
          <JerseyStripes color={hAccent} />
          <TeamDisplay name={match.homeTeam} code={match.homeTeamCode} flagUrl={match.homeTeamFlagUrl} accent={hAccent} />
        </div>

        {/* Centre panel */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-1 px-4 py-4 shrink-0"
             style={{
               width: 120,
               background: 'rgba(3,11,31,0.92)',
               backdropFilter: 'blur(12px)',
               borderLeft: `2px solid ${hPrimary}44`,
               borderRight: `2px solid ${aPrimary}44`,
             }}>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 text-center leading-snug">
            {stageLabel}
          </span>

          {isFinished || isLive ? (
            <div className="text-4xl font-black leading-none tracking-tight mt-1"
                 style={{ color: isLive ? '#ff4444' : '#fff', textShadow: isLive ? '0 0 20px rgba(255,68,68,0.7)' : 'none' }}>
              {match.homeScore ?? 0}<span className="text-slate-600 mx-0.5 text-3xl">-</span>{match.awayScore ?? 0}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-0.5 mt-1">
              <div className="flex items-center gap-1 text-lg font-black text-white">
                <Clock className="w-4 h-4 text-slate-400" />
                {format(kickoff, 'HH:mm')}
              </div>
            </div>
          )}

          <div className="text-[11px] font-bold mt-0.5" style={{ color: status.color }}>
            {status.label}
          </div>
          <div className="text-[10px] font-medium text-slate-600">
            {format(kickoff, 'dd MMM')}
          </div>
        </div>

        {/* Away jersey */}
        <div className="flex-1 relative overflow-hidden flex flex-col items-center justify-center gap-3 py-6 px-4"
             style={{ background: `linear-gradient(210deg, ${aPrimary}aa 0%, ${aPrimary}ee 100%)` }}>
          <JerseyStripes color={aAccent} flip />
          <TeamDisplay name={match.awayTeam} code={match.awayTeamCode} flagUrl={match.awayTeamFlagUrl} accent={aAccent} />
        </div>
      </div>

      {/* ── PREDICTION FOOTER ── */}
      <div className="px-4 py-3.5"
           style={{ background: 'rgba(3,11,31,0.97)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {isLocked ? (
          <LockedPrediction match={match} />
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-1">
              <ScoreInput value={home} onChange={setHome} accent={hPrimary} />
              <span className="text-slate-500 font-black text-xl">–</span>
              <ScoreInput value={away} onChange={setAway} accent={aPrimary} />
            </div>
            <button onClick={save} disabled={saving}
              className="flex items-center gap-2 font-bold text-sm px-5 py-2.5 rounded-xl text-white transition-all disabled:opacity-50"
              style={{ background: saving ? '#6b7280' : 'linear-gradient(135deg, #00A651, #0077C8)' }}>
              <Zap className="w-4 h-4" />
              {saving ? 'Saving…' : 'Predict'}
            </button>
          </div>
        )}
        {!isLocked && (
          <p className="text-[11px] text-slate-600 mt-2 flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Locks {format(deadline, 'HH:mm, dd MMM')}
          </p>
        )}
      </div>
    </div>
  )
}

function TeamDisplay({ name, code, flagUrl, accent }: {
  name: string; code: string | null; flagUrl: string | null; primary?: string; accent: string
}) {
  return (
    <>
      {flagUrl ? (
        <img src={flagUrl} alt={name}
             className="relative z-10 w-16 h-11 object-cover rounded-xl shadow-xl"
             style={{ boxShadow: '0 6px 20px rgba(0,0,0,0.6)' }} />
      ) : (
        <div className="relative z-10 w-16 h-11 rounded-xl flex items-center justify-center font-black text-sm tracking-wider"
             style={{
               background: `${accent}22`,
               border: `2px solid ${accent}55`,
               color: accent,
               textShadow: `0 0 8px ${accent}88`,
             }}>
          {code ?? name.slice(0, 3).toUpperCase()}
        </div>
      )}
      <span className="relative z-10 text-sm font-extrabold text-white text-center leading-tight max-w-[100px]"
            style={{ textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}>
        {name}
      </span>
    </>
  )
}

function JerseyStripes({ color, flip }: { color: string; flip?: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
         style={{ opacity: 0.1, transform: flip ? 'scaleX(-1)' : undefined }}>
      {[-40, 0, 40, 80, 120, 160].map((x) => (
        <div key={x} className="absolute top-0 bottom-0 w-8"
             style={{ left: x, background: color, transform: 'skewX(-14deg)' }} />
      ))}
    </div>
  )
}

function ScoreInput({ value, onChange, accent }: { value: string; onChange: (v: string) => void; accent: string }) {
  return (
    <input
      type="number" min={0} max={20}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-14 text-center rounded-xl py-2.5 text-white font-extrabold text-xl focus:outline-none transition-all"
      style={{ background: `${accent}20`, border: `1.5px solid ${accent}50` }}
      placeholder="–"
    />
  )
}

function LockedPrediction({ match }: { match: Match }) {
  const pred = match.userPrediction
  if (!pred) {
    return (
      <p className="text-xs text-slate-600 flex items-center gap-1.5">
        <Lock className="w-3.5 h-3.5" /> No prediction submitted
      </p>
    )
  }
  const pts = pred.pointsAwarded
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm">
        <Lock className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-slate-400">Your pick:</span>
        <span className="font-extrabold text-white text-base">{pred.predictedHomeScore} – {pred.predictedAwayScore}</span>
      </div>
      {pts !== null && (
        <div className="flex items-center gap-1.5 font-extrabold text-sm px-3.5 py-1.5 rounded-xl"
             style={{
               background: pts === 5 ? 'rgba(255,215,0,0.15)' : pts > 0 ? 'rgba(0,166,81,0.15)' : 'rgba(100,116,139,0.1)',
               color:      pts === 5 ? '#FFD700'              : pts > 0 ? '#4ade80'              : '#64748b',
             }}>
          <CheckCircle className="w-3.5 h-3.5" />
          {pts} pts
        </div>
      )}
    </div>
  )
}

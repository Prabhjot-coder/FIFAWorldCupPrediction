export interface User {
  id: string
  email: string
  fullName: string
  company: string | null
  jobTitle: string | null
  avatarUrl: string | null
  totalPoints: number
  globalRank: number
  isEmailVerified: boolean
  authProvider: 'Email' | 'LinkedIn'
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface Match {
  id: string
  homeTeam: string
  awayTeam: string
  homeTeamCode: string | null
  awayTeamCode: string | null
  homeTeamFlagUrl: string | null
  awayTeamFlagUrl: string | null
  kickoffUtc: string
  predictionDeadlineUtc: string
  stage: string
  group: string | null
  matchNumber: string | null
  venue: string | null
  city: string | null
  homeScore: number | null
  awayScore: number | null
  status: 'Scheduled' | 'Live' | 'Finished' | 'Postponed' | 'Cancelled'
  isPredictionLocked: boolean
  userPrediction: PredictionSummary | null
}

export interface PredictionSummary {
  id: string
  predictedHomeScore: number
  predictedAwayScore: number
  pointsAwarded: number | null
  isLocked: boolean
}

export interface Prediction {
  id: string
  userId: string
  matchId: string
  predictedHomeScore: number
  predictedAwayScore: number
  pointsAwarded: number | null
  isLocked: boolean
  createdAt: string
  match: Match | null
}

export interface IndividualLeaderboardEntry {
  rank: number
  userId: string
  fullName: string
  company: string | null
  avatarUrl: string | null
  totalPoints: number
  predictionsCount: number
  exactScores: number
  correctResults: number
}

export interface CompanyLeaderboardEntry {
  rank: number
  companyName: string
  totalPoints: number
  memberCount: number
  averagePoints: number
}

export interface LeaderboardResponse<T> {
  entries: T[]
  total: number
  currentUserRank: number | null
}

export interface MatchListResponse {
  matches: Match[]
  total: number
}

export interface ApiError {
  message: string
}

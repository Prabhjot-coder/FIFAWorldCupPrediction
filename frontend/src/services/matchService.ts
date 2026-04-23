import api from './api'
import type { Match, MatchListResponse } from '@/types'

export const matchService = {
  async getMatches(params?: {
    stage?: string
    status?: string
    page?: number
    pageSize?: number
  }): Promise<MatchListResponse> {
    const res = await api.get<MatchListResponse>('/matches', { params })
    return res.data
  },

  async getMatch(id: string): Promise<Match> {
    const res = await api.get<Match>(`/matches/${id}`)
    return res.data
  },
}

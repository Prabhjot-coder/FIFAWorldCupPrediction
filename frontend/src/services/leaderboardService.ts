import api from './api'
import type {
  CompanyLeaderboardEntry,
  IndividualLeaderboardEntry,
  LeaderboardResponse,
} from '@/types'

export const leaderboardService = {
  async getIndividual(
    page = 1,
    pageSize = 50
  ): Promise<LeaderboardResponse<IndividualLeaderboardEntry>> {
    const res = await api.get('/leaderboard/individual', { params: { page, pageSize } })
    return res.data
  },

  async getCompany(
    page = 1,
    pageSize = 50
  ): Promise<LeaderboardResponse<CompanyLeaderboardEntry>> {
    const res = await api.get('/leaderboard/company', { params: { page, pageSize } })
    return res.data
  },
}

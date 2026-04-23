import api from './api'
import type { Prediction } from '@/types'

export const predictionService = {
  async getMyPredictions(): Promise<Prediction[]> {
    const res = await api.get<Prediction[]>('/predictions')
    return res.data
  },

  async upsertPrediction(
    matchId: string,
    predictedHomeScore: number,
    predictedAwayScore: number
  ): Promise<Prediction> {
    const res = await api.put<Prediction>(`/predictions/${matchId}`, {
      matchId,
      predictedHomeScore,
      predictedAwayScore,
    })
    return res.data
  },

  async bulkUpsert(
    predictions: Array<{
      matchId: string
      predictedHomeScore: number
      predictedAwayScore: number
    }>
  ): Promise<{ saved: Prediction[]; errors: string[] }> {
    const res = await api.post('/predictions/bulk', { predictions })
    return res.data
  },
}

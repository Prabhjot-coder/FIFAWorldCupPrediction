import api from './api'
import type { AuthResponse, User } from '@/types'

export const authService = {
  async register(data: {
    email: string
    password: string
    fullName: string
    company?: string
    jobTitle?: string
  }): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data)
    return res.data
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', { email, password })
    return res.data
  },

  async getLinkedInAuthUrl(redirectUri: string): Promise<string> {
    const res = await api.get<{ url: string }>('/auth/linkedin', {
      params: { redirectUri },
    })
    return res.data.url
  },

  async handleLinkedInCallback(code: string): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/linkedin/callback', { code, state: '' })
    return res.data
  },

  async verifyEmail(token: string): Promise<void> {
    await api.post('/auth/verify-email', { token })
  },

  async getCurrentUser(): Promise<User> {
    const res = await api.get<User>('/auth/me')
    return res.data
  },

  saveTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
  },

  clearTokens() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken')
  },
}

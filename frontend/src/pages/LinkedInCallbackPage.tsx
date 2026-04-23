import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authService } from '@/services/authService'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

export default function LinkedInCallbackPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuth()
  const handled = useRef(false)

  useEffect(() => {
    // Guard against StrictMode double-invoke
    if (handled.current) return
    handled.current = true

    const code = params.get('code')
    const error = params.get('error')

    if (error || !code) {
      toast.error(error === 'access_denied' ? 'LinkedIn access denied.' : 'LinkedIn auth failed.')
      navigate('/login', { replace: true })
      return
    }

    authService.handleLinkedInCallback(code)
      .then((res) => {
        login(res.accessToken, res.refreshToken, res.user)

        // Warn if LinkedIn didn't return company/job title (requirement: must auto-extract)
        if (!res.user.company || !res.user.jobTitle) {
          toast.success(`Welcome, ${res.user.fullName}! Please complete your profile.`)
          navigate('/profile', { replace: true })
        } else {
          toast.success(`Welcome, ${res.user.fullName}!`)
          navigate('/matches', { replace: true })
        }
      })
      .catch((err: unknown) => {
        const msg = (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'LinkedIn login failed. Please try again.'
        toast.error(msg)
        navigate('/login', { replace: true })
      })
  }, [params, navigate, login])

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Connecting with LinkedIn…</p>
      </div>
    </div>
  )
}

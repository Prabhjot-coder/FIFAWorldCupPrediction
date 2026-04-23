import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { User, Building2, Briefcase, Mail, Trophy, Target, Star, Linkedin } from 'lucide-react'
import api from '@/services/api'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    company: user?.company ?? '',
    jobTitle: user?.jobTitle ?? '',
  })

  if (!user) {
    navigate('/login', { replace: true })
    return null
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put('/auth/profile', form)
      await refreshUser()
      setEditing(false)
      toast.success('Profile updated.')
    } catch {
      toast.error('Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const isLinkedIn = user.authProvider === 'LinkedIn'

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-white mb-5">Profile</h1>

      {/* Avatar + name */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.fullName}
              className="w-16 h-16 rounded-full object-cover border-2 border-primary-500" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary-800 flex items-center justify-center text-2xl font-bold text-white">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold text-white">{user.fullName}</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isLinkedIn ? (
                <span className="flex items-center gap-1 text-xs text-[#0077B5] bg-[#0077B5]/10 px-2 py-0.5 rounded-full">
                  <Linkedin className="w-3 h-3" /> LinkedIn
                </span>
              ) : (
                <span className="text-xs text-gray-500">Email account</span>
              )}
              {!user.isEmailVerified && !isLinkedIn && (
                <span className="text-xs text-yellow-500 bg-yellow-900/20 px-2 py-0.5 rounded-full">
                  Email unverified
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { icon: Trophy, label: 'Points', value: user.totalPoints, color: 'text-gold-400' },
            { icon: Target, label: 'Global Rank', value: user.globalRank > 0 ? `#${user.globalRank}` : '—', color: 'text-primary-400' },
            { icon: Star, label: 'Provider', value: user.authProvider, color: 'text-green-400' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-gray-800 rounded-xl p-3 text-center">
              <Icon className={`w-4 h-4 ${color} mx-auto mb-1`} />
              <div className="font-bold text-white text-sm">{value}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Editable fields */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white">Professional Info</h3>
          {!editing && (
            <button onClick={() => setEditing(true)}
              className="text-xs text-primary-400 hover:text-primary-300 font-medium">
              Edit
            </button>
          )}
        </div>

        {/* Company / job title required notice for LinkedIn users with missing data */}
        {isLinkedIn && (!user.company || !user.jobTitle) && (
          <div className="mb-4 bg-yellow-900/20 border border-yellow-700/40 rounded-xl px-4 py-3 text-sm text-yellow-300">
            LinkedIn didn't provide your company or job title. Please fill them in below.
          </div>
        )}

        <div className="space-y-3">
          {[
            { icon: User, label: 'Full Name', key: 'fullName', value: user.fullName },
            { icon: Mail, label: 'Email', key: null, value: user.email },
            { icon: Building2, label: 'Company', key: 'company', value: user.company ?? '—' },
            { icon: Briefcase, label: 'Job Title', key: 'jobTitle', value: user.jobTitle ?? '—' },
          ].map(({ icon: Icon, label, key, value }) => (
            <div key={label} className="flex items-start gap-3">
              <Icon className="w-4 h-4 text-gray-500 mt-2.5 shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                {editing && key ? (
                  <input
                    value={form[key as keyof typeof form]}
                    onChange={set(key as keyof typeof form)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary-500"
                  />
                ) : (
                  <p className="text-sm text-white">{value}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {editing && (
          <div className="flex gap-2 mt-4">
            <button onClick={handleSave} disabled={saving}
              className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-medium py-2 rounded-xl text-sm transition-colors">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
            <button onClick={() => setEditing(false)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-medium py-2 rounded-xl text-sm transition-colors">
              Cancel
            </button>
          </div>
        )}
      </div>

      <button onClick={handleLogout}
        className="w-full bg-red-900/20 hover:bg-red-900/40 border border-red-800/40 text-red-400 font-medium py-3 rounded-xl text-sm transition-colors">
        Sign Out
      </button>
    </div>
  )
}

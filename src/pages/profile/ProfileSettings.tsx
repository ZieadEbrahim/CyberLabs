import { useState, type FormEvent } from 'react'
import { AtSign, KeyRound } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function ProfileSettings() {
  const { profile, changeUsername, changePassword } = useAuth()

  const [username, setUsername] = useState(profile?.username ?? '')
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [usernameSuccess, setUsernameSuccess] = useState(false)
  const [savingUsername, setSavingUsername] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  async function onUsernameSubmit(e: FormEvent) {
    e.preventDefault()
    setUsernameError(null)
    setUsernameSuccess(false)
    setSavingUsername(true)
    const { error } = await changeUsername(username.trim().toLowerCase())
    setSavingUsername(false)
    if (error) {
      setUsernameError(error)
      return
    }
    setUsernameSuccess(true)
  }

  async function onPasswordSubmit(e: FormEvent) {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSuccess(false)
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords don't match.")
      return
    }
    setSavingPassword(true)
    const { error } = await changePassword(currentPassword, newPassword)
    setSavingPassword(false)
    if (error) {
      setPasswordError(error)
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordSuccess(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="font-mono text-xs uppercase tracking-[2px] text-muted"># USERNAME</h3>
        <p className="mt-1.5 text-sm text-muted">You can sign in with this instead of your email.</p>
        <form onSubmit={onUsernameSubmit} className="mt-4 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5 text-sm text-ink">
            Username
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value.toLowerCase())
                setUsernameSuccess(false)
              }}
              className="w-56 rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
            />
          </label>
          <button
            type="submit"
            disabled={savingUsername}
            className="inline-flex items-center gap-1.5 rounded-lg bg-net px-5 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
          >
            <AtSign aria-hidden="true" className="h-4 w-4" /> {savingUsername ? 'Saving…' : 'Save username'}
          </button>
        </form>
        {usernameError && <div className="mt-2.5 text-sm text-redx">{usernameError}</div>}
        {usernameSuccess && <div className="mt-2.5 text-sm text-greenx">Username updated.</div>}
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="font-mono text-xs uppercase tracking-[2px] text-muted"># PASSWORD</h3>
        <p className="mt-1.5 text-sm text-muted">Change your password - you'll need your current one.</p>
        <form onSubmit={onPasswordSubmit} className="mt-4 flex flex-col gap-3.5" style={{ maxWidth: 360 }}>
          <label className="flex flex-col gap-1.5 text-sm text-ink">
            Current password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-ink">
            New password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-ink">
            Confirm new password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
            />
          </label>

          {passwordError && <div className="text-sm text-redx">{passwordError}</div>}
          {passwordSuccess && <div className="text-sm text-greenx">Password updated.</div>}

          <button
            type="submit"
            disabled={savingPassword}
            className="mt-1.5 inline-flex items-center justify-center gap-2 rounded-lg bg-net px-5 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
          >
            <KeyRound aria-hidden="true" className="h-4 w-4" /> {savingPassword ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  )
}

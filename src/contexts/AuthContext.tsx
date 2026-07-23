import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { apiGet, apiPost, ApiError } from '@/lib/api'
import type { AuthUser, Profile } from '@/types/api'

const GENERIC_LOGIN_ERROR = 'Invalid email/username or password.'

interface AuthState {
  user: AuthUser | null
  profile: Profile | null
  role: 'student' | 'admin' | 'super_admin' | null
  loading: boolean
  signIn: (identifier: string, password: string, captchaToken: string | null) => Promise<{ error: string | null }>
  signUp: (
    email: string,
    password: string,
    username: string,
    groupCode: string,
    captchaToken: string | null,
  ) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>
  signOut: () => Promise<void>
  resetPasswordForEmail: (email: string, captchaToken: string | null) => Promise<{ error: string | null }>
  /** Verifies a signup/reset token issued by email - used by VerifyEmail and
   *  ResetPassword, which read the token from the URL's `?token=` query. */
  verifyEmail: (token: string) => Promise<{ error: string | null }>
  resetPassword: (token: string, newPassword: string) => Promise<{ error: string | null }>
  /** Self-service settings for an already-signed-in user - distinct from the
   *  token-based resetPassword above. */
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ error: string | null }>
  changeUsername: (newUsername: string) => Promise<{ error: string | null }>
  /** Re-fetches /auth/me and updates user/profile - called after any action
   *  that changes the session cookie server-side (login, verify-email). */
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  async function refresh() {
    try {
      const data = await apiGet<{ user: AuthUser; profile: Profile }>('/auth/me')
      setUser(data.user)
      setProfile(data.profile)
    } catch {
      setUser(null)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function signIn(identifier: string, password: string, captchaToken: string | null) {
    try {
      await apiPost('/auth/login', { identifier, password, captchaToken })
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : GENERIC_LOGIN_ERROR }
    }
    await refresh()
    return { error: null }
  }

  async function signUp(
    email: string,
    password: string,
    username: string,
    groupCode: string,
    captchaToken: string | null,
  ) {
    try {
      const data = await apiPost<{ needsEmailConfirmation: boolean }>('/auth/signup', {
        email,
        password,
        username,
        groupCode,
        captchaToken,
      })
      return { error: null, needsEmailConfirmation: data.needsEmailConfirmation }
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : 'Sign-up failed.', needsEmailConfirmation: false }
    }
  }

  async function signOut() {
    await apiPost('/auth/logout').catch(() => {})
    setUser(null)
    setProfile(null)
  }

  async function resetPasswordForEmail(email: string, captchaToken: string | null) {
    try {
      await apiPost('/auth/forgot-password', { email, captchaToken })
      return { error: null }
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : 'Something went wrong.' }
    }
  }

  async function verifyEmail(token: string) {
    try {
      await apiGet(`/auth/verify-email?token=${encodeURIComponent(token)}`)
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : 'This verification link is invalid or has expired.' }
    }
    await refresh()
    return { error: null }
  }

  async function resetPassword(token: string, newPassword: string) {
    try {
      await apiPost('/auth/reset-password', { token, newPassword })
      return { error: null }
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : 'Something went wrong.' }
    }
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    try {
      await apiPost('/auth/change-password', { currentPassword, newPassword })
      return { error: null }
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : 'Something went wrong.' }
    }
  }

  async function changeUsername(newUsername: string) {
    try {
      await apiPost('/auth/change-username', { newUsername })
    } catch (err) {
      return { error: err instanceof ApiError ? err.message : 'Something went wrong.' }
    }
    await refresh()
    return { error: null }
  }

  // Memoized on [user, profile, loading] only - the handler functions below
  // are redefined every render (not wrapped in useCallback) but that's fine
  // here: this recomputes only when the actual state changes, at which point
  // it captures whichever function references exist then, so nothing goes
  // stale. Without this, every consumer of useAuth() re-rendered on every
  // AuthProvider render, regardless of whether anything they read changed.
  const value: AuthState = useMemo(
    () => ({
      user,
      profile,
      role: profile?.role ?? null,
      loading,
      signIn,
      signUp,
      signOut,
      resetPasswordForEmail,
      verifyEmail,
      resetPassword,
      changePassword,
      changeUsername,
      refresh,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, profile, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

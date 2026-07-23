import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import PageLoader from '@/components/layout/PageLoader'
import Turnstile from '@/components/auth/Turnstile'
import { useAuth } from '@/contexts/AuthContext'
import { UserPlus, MailCheck } from 'lucide-react'

export default function Signup() {
  const { signUp, user, loading } = useAuth()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect') || '/profile'

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [groupCode, setGroupCode] = useState('')
  const [password, setPassword] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)

  if (loading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (user) {
    return <Navigate to={redirect} replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const { error, needsEmailConfirmation } = await signUp(email, password, username, groupCode, captchaToken)
    setSubmitting(false)
    if (error) {
      setError(error)
      return
    }
    if (needsEmailConfirmation) {
      setAwaitingConfirmation(true)
      return
    }
  }

  const loginHref = redirect !== '/' ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'

  if (awaitingConfirmation) {
    return (
      <Layout>
        <div className="mx-auto flex max-w-[420px] flex-col items-center px-5.5 pt-20 pb-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-net bg-net/10 text-net">
            <MailCheck aria-hidden="true" className="h-7 w-7" />
          </span>
          <h1 className="mt-5 mb-2 font-display text-2xl font-bold">Check your email</h1>
          <p className="text-sm text-muted">
            We sent a confirmation link to <b className="text-ink">{email}</b>. Click it, then come back and sign in.
          </p>
          <Link to={loginHref} className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110">
            Back to Sign In
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mx-auto flex max-w-[400px] flex-col px-5.5 pt-20 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Create account</div>
        <h1 className="mt-2.5 mb-7 font-display text-[28px] font-bold">Join CyberLabs</h1>

        <div className="rounded-xl border border-line bg-surface2 p-6">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Group code
              <input
                type="text"
                required
                autoComplete="off"
                value={groupCode}
                onChange={(e) => setGroupCode(e.target.value.toUpperCase())}
                className="rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm uppercase text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
              />
              <span className="text-xs text-muted">The code your instructor shared with you.</span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Username
              <input
                type="text"
                required
                minLength={3}
                maxLength={20}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                className="rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
              />
              <span className="text-xs text-muted">
                3-20 characters - lowercase letters, numbers, underscores, must start with a letter. You can sign in
                with this instead of your email.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Password
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
              />
              <span className="text-xs text-muted">At least 8 characters.</span>
            </label>

            <Turnstile onToken={setCaptchaToken} />

            {error && <div className="text-sm text-redx">{error}</div>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1.5 inline-flex items-center justify-center gap-2 rounded-lg bg-net px-5 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
            >
              <UserPlus aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link to={loginHref} className="text-net">Sign in</Link>
        </p>
      </div>
    </Layout>
  )
}

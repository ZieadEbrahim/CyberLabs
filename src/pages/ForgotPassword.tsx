import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Turnstile from '@/components/auth/Turnstile'
import { useAuth } from '@/contexts/AuthContext'
import { KeyRound, MailCheck } from 'lucide-react'

export default function ForgotPassword() {
  const { resetPasswordForEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const { error } = await resetPasswordForEmail(email, captchaToken)
    setSubmitting(false)
    // The API deliberately never reveals whether the email is registered
    // (avoids enumeration) - a real error here means the request itself
    // failed, not "no such account."
    if (error) {
      setError(error)
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <Layout>
        <div className="mx-auto flex max-w-[420px] flex-col items-center px-5.5 pt-20 pb-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-net bg-net/10 text-net">
            <MailCheck aria-hidden="true" className="h-7 w-7" />
          </span>
          <h1 className="mt-5 mb-2 font-display text-2xl font-bold">Check your email</h1>
          <p className="text-sm text-muted">
            If an account exists for <b className="text-ink">{email}</b>, we've sent a password reset link. Click it to choose a new password.
          </p>
          <Link to="/login" className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110">
            Back to Sign In
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mx-auto flex max-w-[400px] flex-col px-5.5 pt-20 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Reset password</div>
        <h1 className="mt-2.5 mb-2 font-display text-[28px] font-bold">Forgot your password?</h1>
        <p className="mb-7 text-sm text-muted">Enter the email on your account and we'll send you a reset link.</p>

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

            <Turnstile onToken={setCaptchaToken} />

            {error && <div className="text-sm text-redx">{error}</div>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1.5 inline-flex items-center justify-center gap-2 rounded-lg bg-net px-5 py-2.5 font-display text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
            >
              <KeyRound aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Remembered it? <Link to="/login" className="text-net">Back to Sign In</Link>
        </p>
      </div>
    </Layout>
  )
}

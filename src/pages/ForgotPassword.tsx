import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Turnstile, { type TurnstileHandle } from '@/components/auth/Turnstile'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button, { buttonVariants } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { KeyRound, MailCheck } from 'lucide-react'

export default function ForgotPassword() {
  const { resetPasswordForEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const turnstileRef = useRef<TurnstileHandle>(null)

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
      // The token is single-use - without resetting, a retry reuses the
      // stale one and gets a false "CAPTCHA verification failed" instead of
      // the real reason for this failure.
      turnstileRef.current?.reset()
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
          <Link to="/login" className={buttonVariants({ size: 'lg' }) + ' mt-6 no-underline'}>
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

        <Card className="p-6">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Email
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <Turnstile ref={turnstileRef} onToken={setCaptchaToken} />

            {error && <div className="text-sm text-redx">{error}</div>}

            <Button type="submit" disabled={submitting} size="md" className="mt-1.5">
              <KeyRound aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-muted">
          Remembered it? <Link to="/login" className="text-net">Back to Sign In</Link>
        </p>
      </div>
    </Layout>
  )
}

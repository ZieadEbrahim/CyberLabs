import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import PageLoader from '@/components/layout/PageLoader'
import Turnstile, { type TurnstileHandle } from '@/components/auth/Turnstile'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button, { buttonVariants } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { UserPlus, MailCheck, Eye, EyeOff } from 'lucide-react'

export default function Signup() {
  const { signUp, user, loading } = useAuth()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect') || '/profile'

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [groupCode, setGroupCode] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)
  const turnstileRef = useRef<TurnstileHandle>(null)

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
      // The token is single-use - without resetting, a retry reuses the
      // stale one and gets a false "CAPTCHA verification failed" instead of
      // the real reason for this failure.
      turnstileRef.current?.reset()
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
          <Link to={loginHref} className={buttonVariants({ size: 'lg' }) + ' mt-6 no-underline'}>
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
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Group code
              <Input
                type="text"
                required
                autoComplete="off"
                value={groupCode}
                onChange={(e) => setGroupCode(e.target.value.toUpperCase())}
                className="font-mono uppercase"
              />
              <span className="text-xs text-muted">The code your instructor shared with you.</span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Username
              <Input
                type="text"
                required
                minLength={3}
                maxLength={20}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                className="font-mono"
              />
              <span className="text-xs text-muted">
                3-20 characters - lowercase letters, numbers, underscores, must start with a letter. You can sign in
                with this instead of your email.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Password
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-muted transition hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />
              <span className="text-xs text-muted">At least 8 characters.</span>
            </label>

            <Turnstile ref={turnstileRef} onToken={setCaptchaToken} />

            {error && <div className="text-sm text-redx">{error}</div>}

            <Button type="submit" disabled={submitting} size="md" className="mt-1.5">
              <UserPlus aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link to={loginHref} className="text-net">Sign in</Link>
        </p>
      </div>
    </Layout>
  )
}

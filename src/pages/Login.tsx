import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import PageLoader from '@/components/layout/PageLoader'
import Turnstile, { type TurnstileHandle } from '@/components/auth/Turnstile'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { LogIn, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const { signIn, user, loading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect') || '/profile'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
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
    const { error } = await signIn(identifier, password, captchaToken)
    setSubmitting(false)
    if (error) {
      setError(error)
      // The token is single-use - without resetting, a retry reuses the
      // stale one and gets a false "CAPTCHA verification failed" instead of
      // the real reason for this failure.
      turnstileRef.current?.reset()
      return
    }
    navigate(redirect, { replace: true })
  }

  const signupHref = redirect !== '/' ? `/signup?redirect=${encodeURIComponent(redirect)}` : '/signup'

  return (
    <Layout>
      <div className="mx-auto flex max-w-[400px] flex-col px-5.5 pt-20 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Sign in</div>
        <h1 className="mt-2.5 mb-7 font-display text-[28px] font-bold">Welcome back</h1>

        <Card className="p-6">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Email or username
              <Input
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              <span className="flex items-center justify-between">
                Password
                <Link to="/forgot-password" className="font-mono text-xs text-net no-underline hover:underline">Forgot password?</Link>
              </span>
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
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
            </label>

            <Turnstile ref={turnstileRef} onToken={setCaptchaToken} />

            {error && <div className="text-sm text-redx">{error}</div>}

            <Button type="submit" disabled={submitting} size="md" className="mt-1.5">
              <LogIn aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-muted">
          New here? <Link to={signupHref} className="text-net">Create an account</Link>
        </p>
      </div>
    </Layout>
  )
}

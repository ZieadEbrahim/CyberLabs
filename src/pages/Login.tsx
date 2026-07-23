import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import PageLoader from '@/components/layout/PageLoader'
import Turnstile from '@/components/auth/Turnstile'
import { useAuth } from '@/contexts/AuthContext'
import { LogIn } from 'lucide-react'

export default function Login() {
  const { signIn, user, loading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect') || '/profile'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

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

        <div className="rounded-xl border border-line bg-surface2 p-6">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Email or username
              <input
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="rounded-lg border border-line bg-well px-3.5 py-2.5 text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              <span className="flex items-center justify-between">
                Password
                <Link to="/forgot-password" className="font-mono text-xs text-net no-underline hover:underline">Forgot password?</Link>
              </span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              <LogIn aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          New here? <Link to={signupHref} className="text-net">Create an account</Link>
        </p>
      </div>
    </Layout>
  )
}

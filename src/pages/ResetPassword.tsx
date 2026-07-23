import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button, { buttonVariants } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { KeyRound, ShieldAlert, CheckCircle2, Eye, EyeOff } from 'lucide-react'

export default function ResetPassword() {
  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  // The reset link carries its own token explicitly in the URL (no ambient
  // recovery session) - no token means the link was missing, already used,
  // or malformed before it ever reaches the server.
  if (!token) {
    return (
      <Layout>
        <div className="mx-auto flex max-w-[420px] flex-col items-center px-5.5 pt-20 pb-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-redx bg-redx/10 text-redx">
            <ShieldAlert aria-hidden="true" className="h-7 w-7" />
          </span>
          <h1 className="mt-5 mb-2 font-display text-2xl font-bold">This link isn't valid</h1>
          <p className="text-sm text-muted">It may have expired or already been used. Request a new one below.</p>
          <Link to="/forgot-password" className={buttonVariants({ size: 'lg' }) + ' mt-6 no-underline'}>
            Request a new link
          </Link>
        </div>
      </Layout>
    )
  }

  if (done) {
    return (
      <Layout>
        <div className="mx-auto flex max-w-[420px] flex-col items-center px-5.5 pt-20 pb-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-greenx bg-greenx/10 text-greenx">
            <CheckCircle2 aria-hidden="true" className="h-7 w-7" />
          </span>
          <h1 className="mt-5 mb-2 font-display text-2xl font-bold">Password updated</h1>
          <p className="text-sm text-muted">You're all set.</p>
          <Link to="/login" className={buttonVariants({ size: 'lg' }) + ' mt-6 no-underline'}>
            Continue to Sign In →
          </Link>
        </div>
      </Layout>
    )
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError("Passwords don't match.")
      return
    }
    setSubmitting(true)
    const { error } = await resetPassword(token, password)
    setSubmitting(false)
    if (error) {
      setError(error)
      return
    }
    setDone(true)
    setTimeout(() => navigate('/login', { replace: true }), 2500)
  }

  return (
    <Layout>
      <div className="mx-auto flex max-w-[400px] flex-col px-5.5 pt-20 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Reset password</div>
        <h1 className="mt-2.5 mb-7 font-display text-[28px] font-bold">Choose a new password</h1>

        <Card className="p-6">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              New password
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
            <label className="flex flex-col gap-1.5 text-sm text-ink">
              Confirm new password
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>

            {error && <div className="text-sm text-redx">{error}</div>}

            <Button type="submit" disabled={submitting} size="md" className="mt-1.5">
              <KeyRound aria-hidden="true" className="h-4 w-4" /> {submitting ? 'Updating…' : 'Update password'}
            </Button>
          </form>
        </Card>
      </div>
    </Layout>
  )
}

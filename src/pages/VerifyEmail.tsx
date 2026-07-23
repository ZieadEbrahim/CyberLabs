import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import PageLoader from '@/components/layout/PageLoader'
import { useAuth } from '@/contexts/AuthContext'
import { ShieldAlert, CheckCircle2 } from 'lucide-react'

export default function VerifyEmail() {
  const { verifyEmail } = useAuth()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [status, setStatus] = useState<'checking' | 'done' | 'error'>('checking')
  const [error, setError] = useState<string | null>(null)
  const ranFor = useRef<string | null>(null)

  useEffect(() => {
    if (!token || ranFor.current === token) return
    ranFor.current = token
    verifyEmail(token).then(({ error }) => {
      if (error) {
        setError(error)
        setStatus('error')
      } else {
        setStatus('done')
      }
    })
  }, [token, verifyEmail])

  if (!token || status === 'error') {
    return (
      <Layout>
        <div className="mx-auto flex max-w-[420px] flex-col items-center px-5.5 pt-20 pb-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-redx bg-redx/10 text-redx">
            <ShieldAlert aria-hidden="true" className="h-7 w-7" />
          </span>
          <h1 className="mt-5 mb-2 font-display text-2xl font-bold">This link isn't valid</h1>
          <p className="text-sm text-muted">{error ?? "It may have expired or already been used."}</p>
          <Link
            to="/signup"
            className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110"
          >
            Back to Sign Up
          </Link>
        </div>
      </Layout>
    )
  }

  if (status === 'checking') {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mx-auto flex max-w-[420px] flex-col items-center px-5.5 pt-20 pb-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-greenx bg-greenx/10 text-greenx">
          <CheckCircle2 aria-hidden="true" className="h-7 w-7" />
        </span>
        <h1 className="mt-5 mb-2 font-display text-2xl font-bold">Email verified</h1>
        <p className="text-sm text-muted">You're signed in - let's get started.</p>
        <Link
          to="/profile"
          className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110"
        >
          Continue to your profile →
        </Link>
      </div>
    </Layout>
  )
}

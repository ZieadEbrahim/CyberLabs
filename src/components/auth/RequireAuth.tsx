import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import PageLoader from '@/components/layout/PageLoader'
import { useAuth } from '@/contexts/AuthContext'

/** Wraps every session page - signed-out visitors are bounced to /login and
 *  sent right back here (via ?redirect=) once they sign in. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader />
  if (!user) {
    const redirect = encodeURIComponent(location.pathname)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }
  return <>{children}</>
}

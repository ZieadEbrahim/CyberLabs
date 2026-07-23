import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import PageLoader from '@/components/layout/PageLoader'
import { useAuth } from '@/contexts/AuthContext'

/** Wraps /admin - signed-out visitors go to /login, signed-in non-admins
 *  are bounced to Home (deliberately not told "you're logged in but not
 *  admin," to avoid inviting privilege-probing). */
export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, role, loading } = useAuth()

  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/login?redirect=/admin" replace />
  if (role !== 'admin' && role !== 'super_admin') return <Navigate to="/" replace />
  return <>{children}</>
}

import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { apiGet, ApiError } from '@/lib/api'
import type { Profile, AdminQuizProgressRow, AdminFibProgressRow, SessionRow, Group } from '@/types/api'
import { LayoutDashboard, Users, ListChecks, KeySquare, Trophy, UserCog, LogOut, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import PageLoader from '@/components/layout/PageLoader'
import Logo from '@/components/Logo'
import ThemeToggle from '@/components/ThemeToggle'

export interface AdminOutletContext {
  students: Profile[]
  quizRows: AdminQuizProgressRow[]
  fibRows: AdminFibProgressRow[]
  sessions: SessionRow[]
  groups: Group[]
  reload: () => Promise<void>
}

const NAV_ITEMS = [
  { to: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/sessions', label: 'Sessions', icon: ListChecks },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/groups', label: 'Groups', icon: KeySquare },
  { to: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
]

/**
 * Fixed sidebar for navigation, but themed with the same tokens as the rest
 * of the site (student pages, landing page) - only the layout shape (sidebar
 * vs top bar) sets this apart, not a separate color language.
 */
export default function AdminLayout() {
  const { user, role, signOut } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [students, setStudents] = useState<Profile[]>([])
  const [quizRows, setQuizRows] = useState<AdminQuizProgressRow[]>([])
  const [fibRows, setFibRows] = useState<AdminFibProgressRow[]>([])
  const [sessions, setSessions] = useState<SessionRow[]>([])
  const [groups, setGroups] = useState<Group[]>([])

  async function reload() {
    setLoading(true)
    setError(null)
    try {
      const [studentsData, quizData, fibData, sessionsData, groupsData] = await Promise.all([
        apiGet<Profile[]>('/admin/students'),
        apiGet<AdminQuizProgressRow[]>('/admin/quiz-progress'),
        apiGet<AdminFibProgressRow[]>('/admin/fib-progress'),
        apiGet<SessionRow[]>('/sessions'),
        apiGet<Group[]>('/admin/groups'),
      ])
      setStudents(studentsData)
      setQuizRows(quizData)
      setFibRows(fibData)
      setSessions(sessionsData)
      setGroups(groupsData)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const navItems = role === 'super_admin' ? [...NAV_ITEMS, { to: '/admin/instructors', label: 'Instructors', icon: UserCog }] : NAV_ITEMS

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="flex w-60 flex-none flex-col border-r border-line bg-surface px-3 py-5">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-net text-white">
            <Logo className="h-[19px] w-[19px]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-display text-sm font-bold text-net">Control Center</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
              {role?.replace('_', ' ')}
            </div>
          </div>
          <ThemeToggle />
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2.5 font-display text-sm no-underline transition',
                  isActive
                    ? 'bg-net/10 text-net'
                    : 'text-muted hover:bg-net/6 hover:text-net',
                )
              }
            >
              <item.icon aria-hidden="true" className="h-4 w-4" /> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3.5">
          <div className="truncate px-2 pb-1 font-mono text-xs text-muted">{user?.email}</div>
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-mono text-xs text-muted no-underline transition hover:text-net"
          >
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /> View site
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-mono text-xs text-muted transition hover:text-redx"
          >
            <LogOut aria-hidden="true" className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 px-8 py-8">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <div className="rounded-md border border-redx bg-redx/6 p-4.5 text-sm text-redx">
            Couldn't load dashboard data: {error}
          </div>
        ) : (
          <Outlet context={{ students, quizRows, fibRows, sessions, groups, reload } satisfies AdminOutletContext} />
        )}
      </main>
    </div>
  )
}

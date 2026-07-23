import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ShieldCheck, LogOut, UserCircle2, BookOpen, FlaskConical, LibraryBig } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import Logo from '@/components/Logo'
import ThemeToggle from '@/components/ThemeToggle'

const NAV_LINKS = [
  { to: '/sessions', label: 'Sessions', icon: BookOpen },
  { to: '/labs', label: 'Labs', icon: FlaskConical },
  { to: '/resources', label: 'Resources', icon: LibraryBig },
]

export default function TopBar({ sessionLabel }: { sessionLabel?: string }) {
  const { user, role, loading, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="sticky top-[3px] z-95 flex items-center gap-3.5 border-b border-line bg-bg/92 px-5 py-2.5 backdrop-blur-md">
      <Link
        to="/"
        title="CyberLabs Home"
        className="inline-flex items-center gap-2 font-display text-base font-bold tracking-wide text-ink no-underline transition hover:brightness-125"
      >
        <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-net text-white">
          <Logo className="h-[19px] w-[19px]" />
        </span>
        <span className="text-ink">CyberLabs</span>
      </Link>
      {!loading && user && (
        <nav className="hidden items-center gap-1 border-l border-line pl-3.5 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs no-underline transition',
                  isActive ? 'bg-net/12 text-net' : 'text-muted hover:text-ink',
                )
              }
            >
              <item.icon aria-hidden="true" className="h-3.5 w-3.5" /> {item.label}
            </NavLink>
          ))}
        </nav>
      )}
      {sessionLabel && (
        <span className="hidden border-l border-line pl-3.5 font-mono text-xs text-muted sm:inline">
          {sessionLabel}
        </span>
      )}

      <div className="ml-auto flex items-center gap-3">
        <ThemeToggle />
        {!loading &&
          (user ? (
            <>
              {(role === 'admin' || role === 'super_admin') && (
                <Link
                  to="/admin"
                  className="hidden items-center gap-1.5 font-mono text-xs text-muted no-underline transition hover:text-net sm:inline-flex"
                >
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Admin
                </Link>
              )}
              <Link
                to="/profile"
                className="hidden items-center gap-1.5 font-mono text-xs text-muted no-underline transition hover:text-net sm:inline-flex"
              >
                <UserCircle2 aria-hidden="true" className="h-3.5 w-3.5" /> Profile
              </Link>
              <span className="hidden font-mono text-xs text-muted sm:inline">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 font-mono text-xs text-muted transition hover:border-redx hover:text-redx"
              >
                <LogOut aria-hidden="true" className="h-3.5 w-3.5" /> Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border border-net px-3 py-1.5 font-display text-xs text-net no-underline transition hover:bg-net/12"
            >
              Sign in
            </Link>
          ))}
      </div>
    </div>
  )
}

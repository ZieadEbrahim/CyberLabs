import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import Logo from '@/components/Logo'

const AUTHED_LINKS = [
  { to: '/sessions', label: 'Sessions' },
  { to: '/labs', label: 'Labs' },
  { to: '/resources', label: 'Resources' },
]

const GUEST_LINKS = [
  { to: '/login', label: 'Sign in' },
  { to: '/signup', label: 'Create account' },
]

export default function Footer() {
  const { user } = useAuth()
  const links = user ? AUTHED_LINKS : GUEST_LINKS

  return (
    <footer className="border-t border-line px-5 py-8">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <Link to="/" className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink no-underline">
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-md bg-net text-white">
            <Logo className="h-4 w-4" />
          </span>
          CyberLabs
        </Link>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-xs text-muted">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-muted no-underline transition hover:text-net">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="font-mono text-xs text-muted">&copy; {new Date().getFullYear()} CyberLabs</p>
      </div>
    </footer>
  )
}

import { NavLink, Outlet } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { UserCircle2, Trophy, Award, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/profile', label: 'Overview', icon: UserCircle2, end: true },
  { to: '/profile/achievements', label: 'Achievements', icon: Award, end: false },
  { to: '/profile/leaderboard', label: 'Leaderboard', icon: Trophy, end: false },
  { to: '/profile/settings', label: 'Settings', icon: Settings, end: false },
]

export default function ProfileLayout() {
  return (
    <Layout sessionLabel="Profile">
      <div className="mx-auto max-w-[980px] px-5.5 pt-14 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Profile</div>
        <h1 className="mt-2.5 mb-8 font-display text-3xl font-bold">Your Profile</h1>

        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <nav className="flex flex-none flex-row gap-1 overflow-x-auto rounded-xl border border-line bg-surface2 p-1.5 md:sticky md:top-20 md:w-52 md:flex-col md:overflow-visible">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex flex-none items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 font-display text-sm no-underline transition',
                    isActive ? 'bg-net/12 text-net' : 'text-muted hover:bg-ink/4 hover:text-ink',
                  )
                }
              >
                <item.icon aria-hidden="true" className="h-4 w-4" /> {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="min-w-0 flex-1">
            <Outlet />
          </div>
        </div>
      </div>
    </Layout>
  )
}

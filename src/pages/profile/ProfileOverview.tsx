import BadgeGrid from '@/components/content/BadgeGrid'
import { SESSION_PROGRESS } from '@/data/progress'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useStreak } from '@/hooks/useStreak'
import { useAuth } from '@/contexts/AuthContext'
import { UserCircle2, ShieldCheck, GraduationCap, Flame } from 'lucide-react'

export default function ProfileOverview() {
  const { user, profile, role } = useAuth()
  const { completedCount, results } = useOverallProgress()
  const { current: streakCurrent, longest: streakLongest } = useStreak()
  const def = SESSION_PROGRESS[0]
  const r = results[0]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3.5 rounded-xl border border-line bg-surface2 p-5.5 sm:flex-row sm:items-center">
        <span aria-hidden="true" className="flex h-14 w-14 flex-none items-center justify-center rounded-full border border-net bg-net/10 text-net">
          <UserCircle2 className="h-8 w-8" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="truncate font-display text-lg font-semibold text-ink">{profile?.display_name || user?.email}</h2>
            <span
              className={
                role === 'admin' || role === 'super_admin'
                  ? 'inline-flex items-center gap-1 rounded-full border border-net bg-net/10 px-2.5 py-0.5 font-mono text-[11px] text-net'
                  : 'inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted'
              }
            >
              {role === 'admin' || role === 'super_admin' ? (
                <>
                  <ShieldCheck aria-hidden="true" className="h-3 w-3" /> {role === 'super_admin' ? 'Super Admin' : 'Admin'}
                </>
              ) : (
                <>
                  <GraduationCap aria-hidden="true" className="h-3 w-3" /> Student
                </>
              )}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-muted">{user?.email}</p>
        </div>
        <div className="flex flex-col items-end gap-1 font-mono text-xs text-muted sm:flex-none">
          <div className="flex items-center gap-1.5">
            <Flame aria-hidden="true" className={`h-4 w-4 ${streakCurrent > 0 ? 'text-amberx' : 'text-muted'}`} />
            <b className={streakCurrent > 0 ? 'text-amberx' : 'text-ink'}>{streakCurrent}</b>-day streak
            {streakLongest > streakCurrent && <span className="text-muted"> (best {streakLongest})</span>}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="font-mono text-xs uppercase tracking-[2px] text-muted"># YOUR STRENGTH</h3>
        <p className="mt-1.5 text-sm text-muted">How you're doing on Session 1's quiz and short-answer questions.</p>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="font-mono text-2xl font-bold text-net">{r.quizRight}/{def.quizTotal}</div>
            <div className="mt-1 font-mono text-[11px] text-muted">quiz correct</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-net">{r.secondaryDone}/{def.secondaryTotal}</div>
            <div className="mt-1 font-mono text-[11px] text-muted">{def.secondaryLabel}</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-net">{r.pct}%</div>
            <div className="mt-1 font-mono text-[11px] text-muted">overall</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="font-mono text-xs uppercase tracking-[2px] text-muted"># BADGES</h3>
        <p className="mt-1.5 text-sm text-muted">Earned by keeping a streak alive or passing the session - locked ones show what unlocks them on hover.</p>
        <div className="mt-4">
          <BadgeGrid ctx={{ streakLongest, completedCount, totalSessions: SESSION_PROGRESS.length }} />
        </div>
      </div>
    </div>
  )
}

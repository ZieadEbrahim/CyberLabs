import BadgeGrid from '@/components/content/BadgeGrid'
import ActivityCalendar from '@/components/content/ActivityCalendar'
import { SESSION_PROGRESS } from '@/data/progress'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useStreak } from '@/hooks/useStreak'
import { getRank } from '@/lib/rank'
import { Trophy, Flame, Zap } from 'lucide-react'

export default function ProfileAchievements() {
  const { completedCount, results } = useOverallProgress()
  const { current: streakCurrent, longest: streakLongest, dates } = useStreak()

  const totalPoints = SESSION_PROGRESS.reduce((sum, def) => sum + def.quizTotal + def.secondaryTotal, 0)
  const earnedPoints = results.reduce(
    (sum, r, i) => sum + Math.min(r.quizRight, SESSION_PROGRESS[i].quizTotal) + Math.min(r.secondaryDone, SESSION_PROGRESS[i].secondaryTotal),
    0,
  )
  const rank = getRank(earnedPoints, totalPoints)

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border border-net/40 bg-net/6 p-5.5">
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="flex h-14 w-14 flex-none items-center justify-center rounded-full border-2 border-net bg-net/10 text-net">
              <Trophy className="h-7 w-7" strokeWidth={1.75} />
            </span>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">Your Rank</div>
              <div className="font-display text-2xl font-bold text-net">{rank.title}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-sm text-amberx">
            <Zap aria-hidden="true" className="h-4 w-4" /> {earnedPoints}/{totalPoints} pts
          </div>
        </div>
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={rank.pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-gradient-to-r from-net to-greenx transition-all" style={{ width: `${rank.pct}%` }} />
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-muted">
            {rank.next
              ? `${rank.next.pointsToNext} pts to ${rank.next.title}`
              : "Top rank reached - there's nowhere higher to climb (yet)"}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[2px] text-muted">
          <Flame aria-hidden="true" className="h-3.5 w-3.5" /> ACTIVITY
        </h3>
        <p className="mt-1.5 text-sm text-muted">
          {streakCurrent > 0 ? `${streakCurrent}-day streak` : 'No active streak right now'}
          {streakLongest > streakCurrent && <span> · best {streakLongest} days</span>}
        </p>
        <div className="mt-4">
          <ActivityCalendar dates={dates} />
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-5.5">
        <h3 className="font-mono text-xs uppercase tracking-[2px] text-muted"># BADGES</h3>
        <p className="mt-1.5 text-sm text-muted">Earned by keeping a streak alive or passing sessions - locked ones show what unlocks them on hover.</p>
        <div className="mt-4">
          <BadgeGrid ctx={{ streakLongest, completedCount, totalSessions: SESSION_PROGRESS.length }} />
        </div>
      </div>
    </div>
  )
}

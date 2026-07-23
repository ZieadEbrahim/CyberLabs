import Layout from '@/components/layout/Layout'
import SessionCard from '@/components/content/SessionCard'
import { SESSION_PROGRESS } from '@/data/progress'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import { Network as NetworkIcon, Terminal, Flame, Zap, ListChecks } from 'lucide-react'

const SESSIONS = [
  { n: '01', title: 'Introduction to Networking', icon: NetworkIcon, color: 'var(--color-net)', difficulty: 'Beginner' },
  { n: '02', title: 'Linux Fundamentals & Core Command Line', icon: Terminal, color: 'var(--color-amberx)', difficulty: 'Beginner' },
]

export default function SessionsIndex() {
  const { currentIndex, results } = useOverallProgress()
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()
  const { role } = useAuth()

  // A hidden session shouldn't leak its existence through the stats bar
  // either - while visibility is still loading, every index is assumed
  // visible (same default useSessionVisibility uses), so these fall back to
  // the unfiltered counts until the real flags settle in.
  const visibleIndices = visibilityLoading
    ? SESSION_PROGRESS.map((_, i) => i)
    : SESSION_PROGRESS.map((_, i) => i).filter((i) => isVisible(SESSION_PROGRESS[i].id))

  const total = visibleIndices.length
  const completedCount = visibleIndices.filter((i) => results[i].complete).length
  const totalPoints = visibleIndices.reduce((sum, i) => sum + SESSION_PROGRESS[i].quizTotal + SESSION_PROGRESS[i].secondaryTotal, 0)
  const earnedPoints = visibleIndices.reduce(
    (sum, i) => sum + Math.min(results[i].quizRight, SESSION_PROGRESS[i].quizTotal) + Math.min(results[i].secondaryDone, SESSION_PROGRESS[i].secondaryTotal),
    0,
  )

  return (
    <Layout sessionLabel="Sessions">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-14 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Sessions</div>
        <h1 className="mt-2.5 mb-6 font-display text-3xl font-bold">Your Sessions</h1>

        <div className="mb-6 grid grid-cols-3 gap-3">
          {visibilityLoading ? (
            Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-[72px] animate-pulse rounded-xl border border-line bg-surface" />
            ))
          ) : (
            <>
              <div className="rounded-xl border border-line bg-surface2 p-4 text-center">
                <div className="flex items-center justify-center gap-1.5 font-mono text-2xl font-bold text-net">
                  <ListChecks aria-hidden="true" className="h-5 w-5" /> {completedCount}/{total}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">Completed</div>
              </div>
              <div className="rounded-xl border border-line bg-surface2 p-4 text-center">
                <div className="flex items-center justify-center gap-1.5 font-mono text-2xl font-bold text-amberx">
                  <Zap aria-hidden="true" className="h-5 w-5" /> {earnedPoints}/{totalPoints}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">Points</div>
              </div>
              <div className="rounded-xl border border-line bg-surface2 p-4 text-center">
                <div className="flex items-center justify-center gap-1.5 font-mono text-2xl font-bold text-redx">
                  <Flame aria-hidden="true" className="h-5 w-5" /> {total ? Math.round((completedCount / total) * 100) : 0}%
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-muted">Progress</div>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibilityLoading
            ? SESSIONS.map((s) => (
                <div key={s.n} className="h-[190px] animate-pulse rounded-xl border border-line bg-surface" />
              ))
            : SESSIONS.map((s, i) => {
                // Only checked once loading has finished - otherwise every
                // session (including ones an admin has hidden) would flash
                // visible for a moment before the real flags load in.
                if (!isVisible(SESSION_PROGRESS[i].id)) return null
                const locked = role !== 'admin' && role !== 'super_admin' && i > 0 && !results[i - 1].complete
                return (
                  <SessionCard
                    key={s.n}
                    n={s.n}
                    title={s.title}
                    icon={s.icon}
                    color={s.color}
                    difficulty={s.difficulty}
                    progressDef={SESSION_PROGRESS[i]}
                    isCurrent={i === currentIndex}
                    locked={locked}
                  />
                )
              })}
        </div>
      </div>
    </Layout>
  )
}

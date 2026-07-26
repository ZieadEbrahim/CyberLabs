import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { SESSION_PROGRESS } from '@/data/progress'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { Flame, Zap, ListChecks, ArrowRight } from 'lucide-react'
import { DOMAINS } from '@/data/domains'
import { cn } from '@/lib/utils'

export default function SessionsIndex() {
  const { currentIndex, results } = useOverallProgress()
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()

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

        {visibilityLoading ? (
          <div className="flex flex-col gap-3.5">
            {DOMAINS.map((d) => (
              <div key={d.id} className="h-24 animate-pulse rounded-xl border border-line bg-surface" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {DOMAINS.map((domain) => {
              const domainIndices = domain.indices.filter((i) => isVisible(SESSION_PROGRESS[i].id))
              if (domainIndices.length === 0) return null
              const domainCompleted = domainIndices.filter((i) => results[i].complete).length
              const isCurrentDomain = domain.indices.includes(currentIndex)

              return (
                <Link
                  key={domain.id}
                  to={`/sessions/${domain.id}`}
                  className={cn(
                    'group flex items-center gap-4 rounded-xl border bg-surface px-5.5 py-4.5 no-underline transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)]',
                    isCurrentDomain ? 'border-net' : 'border-line hover:border-net',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-base font-semibold text-ink">{domain.title}</div>
                    <div className="mt-0.5 text-sm text-muted">{domain.subtitle}</div>
                  </div>
                  <span className="flex-none rounded-full border border-line bg-surface2 px-2.5 py-1 font-mono text-[11px] text-muted">
                    {domainCompleted}/{domainIndices.length} complete
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4.5 w-4.5 flex-none text-muted transition group-hover:translate-x-0.5 group-hover:text-net" />
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}

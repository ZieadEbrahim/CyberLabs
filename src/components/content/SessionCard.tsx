import { Link } from 'react-router-dom'
import { CheckCircle2, ArrowRight, Zap, type LucideIcon } from 'lucide-react'
import { useSessionProgress } from '@/hooks/useSessionProgress'
import type { SessionProgressDef } from '@/data/progress'
import { cn } from '@/lib/utils'

export default function SessionCard({
  n,
  title,
  icon: Icon,
  color,
  difficulty = 'Beginner',
  progressDef,
  isCurrent,
}: {
  n: string
  title: string
  icon: LucideIcon
  color: string
  difficulty?: string
  progressDef: SessionProgressDef
  isCurrent: boolean
}) {
  const { pct, complete, started } = useSessionProgress(progressDef)
  const points = progressDef.quizTotal + progressDef.secondaryTotal

  return (
    <Link to={progressDef.href} className="block h-full no-underline">
      <div
        className={cn(
          'group relative flex h-full flex-col overflow-hidden rounded-xl border bg-surface transition-all hover:-translate-y-1 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)]',
          complete ? 'border-greenx' : isCurrent ? 'border-net' : 'border-line hover:border-net',
        )}
      >
        <div aria-hidden="true" className="h-[3px] w-full flex-none" style={{ background: color }} />

        <div className="flex flex-1 flex-col p-4.5">
          <div className="flex items-start justify-between gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border"
              style={{ borderColor: color, color, backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)` }}
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="rounded-full border border-amberx/40 bg-amberx/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amberx">
              {difficulty}
            </span>
          </div>

          <div className="mt-3.5 font-mono text-[11px] uppercase tracking-wider text-muted">Session {n}</div>
          <h3 className="mt-0.5 font-display text-base font-semibold text-ink">{title}</h3>

          <div className="mt-2.5 flex items-center gap-3 font-mono text-[11px] text-muted">
            <span>{progressDef.topicCount} {progressDef.topicLabel}</span>
            <span className="inline-flex items-center gap-1 text-net">
              <Zap aria-hidden="true" className="h-3 w-3" /> {points} pts
            </span>
          </div>

          <div className="mt-auto pt-3.5">
            {complete ? (
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-greenx">
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" /> Completed
              </div>
            ) : (
              <>
                <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-full bg-gradient-to-r from-net to-greenx transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-xs">
                  <span className="text-muted">{pct}% complete</span>
                  <span className={cn('inline-flex items-center gap-1 font-semibold', isCurrent ? 'text-net' : 'text-muted')}>
                    {started ? 'Continue' : 'Start'} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

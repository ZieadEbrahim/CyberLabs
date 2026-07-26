import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { ArrowRight } from 'lucide-react'
import { SESSION_PROGRESS } from '@/data/progress'
import { DOMAINS } from '@/data/domains'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { cn } from '@/lib/utils'

export default function LabsIndex() {
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()

  return (
    <Layout sessionLabel="Labs">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-14 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Labs</div>
        <h1 className="mt-2.5 mb-2 font-display text-3xl font-bold">Hands-On Practice</h1>
        <p className="mb-8 text-sm text-muted">Pick a domain, then a session to test what you learned - practice games, quizzes, and short answers, kept separate from the lesson itself.</p>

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

              return (
                <Link
                  key={domain.id}
                  to={`/labs/${domain.id}`}
                  className={cn(
                    'group flex items-center gap-4 rounded-xl border border-line bg-surface px-5.5 py-4.5 no-underline transition-all hover:-translate-y-0.5 hover:border-net hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)]',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-base font-semibold text-ink">{domain.title}</div>
                    <div className="mt-0.5 text-sm text-muted">{domain.subtitle}</div>
                  </div>
                  <span className="flex-none rounded-full border border-line bg-surface2 px-2.5 py-1 font-mono text-[11px] text-muted">
                    {domainIndices.length} session{domainIndices.length === 1 ? '' : 's'}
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

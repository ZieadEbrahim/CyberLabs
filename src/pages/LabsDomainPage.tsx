import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { Network, Terminal, ArrowRight, ArrowLeft, Zap, AppWindow, Radar } from 'lucide-react'
import { SESSION_PROGRESS } from '@/data/progress'
import { DOMAINS } from '@/data/domains'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import PageLoader from '@/components/layout/PageLoader'

const SESSIONS = [
  { id: 'session-1', title: 'Introduction to Networking', icon: Network, color: 'var(--color-net)', difficulty: 'Beginner', category: 'Networking' },
  { id: 'session-2', title: 'Linux Fundamentals & Core Command Line', icon: Terminal, color: 'var(--color-amberx)', difficulty: 'Beginner', category: 'Linux' },
  { id: 'session-3', title: 'Windows Fundamentals & Privilege Escalation', icon: AppWindow, color: 'var(--color-bluex)', difficulty: 'Intermediate', category: 'Windows' },
  { id: 'session-4', title: 'Network Reconnaissance & Enumeration', icon: Radar, color: 'var(--color-greenx)', difficulty: 'Intermediate', category: 'Recon' },
]

/** One page per curriculum domain (/labs/domain1, /labs/domain2) - same
 *  domainIndex-as-prop pattern as SessionsDomainPage.tsx, so these stay
 *  plain literal routes with no risk of colliding with the existing
 *  /labs/:sessionId dynamic route. */
export default function LabsDomainPage({ domainIndex }: { domainIndex: number }) {
  const domain = DOMAINS[domainIndex]
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  const domainIndices = domain.indices.filter((i) => isVisible(SESSIONS[i].id))

  return (
    <Layout sessionLabel="Labs">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-14 pb-16">
        <Link to="/labs" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted no-underline hover:text-net">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> All domains
        </Link>
        <div className="mt-3 font-mono text-xs uppercase tracking-[2.5px] text-muted"># Labs</div>
        <h1 className="mt-2.5 mb-1.5 font-display text-3xl font-bold">{domain.title}</h1>
        <p className="mb-8 text-sm text-muted">{domain.subtitle}</p>

        {domainIndices.length === 0 ? (
          <p className="text-sm text-muted">No sessions in this domain are available right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {domainIndices.map((i) => {
              const s = SESSIONS[i]
              const def = SESSION_PROGRESS[i]
              const points = def.quizTotal + def.secondaryTotal
              return (
                <Link
                  key={s.id}
                  to={`/labs/${s.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface no-underline transition-all hover:-translate-y-1 hover:border-net hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)]"
                >
                  <div aria-hidden="true" className="h-[3px] w-full flex-none" style={{ background: s.color }} />
                  <div className="flex flex-1 flex-col p-4.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border"
                        style={{ borderColor: s.color, color: s.color, backgroundColor: `color-mix(in srgb, ${s.color} 10%, transparent)` }}
                      >
                        <s.icon className="h-5 w-5" strokeWidth={2} />
                      </span>
                      <span className="rounded-full border border-amberx/40 bg-amberx/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amberx">
                        {s.difficulty}
                      </span>
                    </div>

                    <div className="mt-3.5 font-mono text-[11px] uppercase tracking-wider text-muted">{s.category}</div>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-ink">{s.title}</h3>

                    <div className="mt-2.5 flex items-center gap-3 font-mono text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1 text-net">
                        <Zap aria-hidden="true" className="h-3 w-3" /> {points} pts
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-end pt-3.5 font-mono text-xs font-semibold text-muted group-hover:text-net">
                      Practice <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}

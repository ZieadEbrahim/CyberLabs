import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { Network, Terminal, ArrowRight, ArrowLeft, BookOpen, AppWindow, Radar } from 'lucide-react'
import { DOMAINS } from '@/data/domains'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import PageLoader from '@/components/layout/PageLoader'

const SESSIONS = [
  { id: 'session-1', title: 'Introduction to Networking', icon: Network, color: 'var(--color-net)', category: 'Networking' },
  { id: 'session-2', title: 'Linux Fundamentals & Core Command Line', icon: Terminal, color: 'var(--color-amberx)', category: 'Linux' },
  { id: 'session-3', title: 'Windows Fundamentals & Privilege Escalation', icon: AppWindow, color: 'var(--color-bluex)', category: 'Windows' },
  { id: 'session-4', title: 'Network Reconnaissance & Enumeration', icon: Radar, color: 'var(--color-greenx)', category: 'Recon' },
]

/** One page per curriculum domain (/resources/domain1, /resources/domain2) -
 *  same domainIndex-as-prop pattern as SessionsDomainPage.tsx /
 *  LabsDomainPage.tsx, so these stay plain literal routes with no risk of
 *  colliding with the existing /resources/:sessionId dynamic route. */
export default function ResourcesDomainPage({ domainIndex }: { domainIndex: number }) {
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
    <Layout sessionLabel="Resources">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-14 pb-16">
        <Link to="/resources" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted no-underline hover:text-net">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> All domains
        </Link>
        <div className="mt-3 font-mono text-xs uppercase tracking-[2.5px] text-muted"># Resources</div>
        <h1 className="mt-2.5 mb-1.5 font-display text-3xl font-bold">{domain.title}</h1>
        <p className="mb-8 text-sm text-muted">{domain.subtitle}</p>

        {domainIndices.length === 0 ? (
          <p className="text-sm text-muted">No sessions in this domain are available right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {domainIndices.map((i) => {
              const s = SESSIONS[i]
              return (
                <Link
                  key={s.id}
                  to={`/resources/${s.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface no-underline transition-all hover:-translate-y-1 hover:border-net hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)]"
                >
                  <div aria-hidden="true" className="h-[3px] w-full flex-none" style={{ background: s.color }} />
                  <div className="flex flex-1 flex-col p-4.5">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border"
                      style={{ borderColor: s.color, color: s.color, backgroundColor: `color-mix(in srgb, ${s.color} 10%, transparent)` }}
                    >
                      <s.icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div className="mt-3.5 font-mono text-[11px] uppercase tracking-wider text-muted">{s.category}</div>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-ink">{s.title}</h3>
                    <div className="mt-auto flex items-center justify-end pt-3.5 font-mono text-xs font-semibold text-muted group-hover:text-net">
                      <BookOpen aria-hidden="true" className="mr-auto h-3.5 w-3.5 text-muted" />
                      View <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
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

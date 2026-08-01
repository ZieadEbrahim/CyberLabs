import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import SessionCard from '@/components/content/SessionCard'
import { SESSION_PROGRESS } from '@/data/progress'
import { DOMAINS } from '@/data/domains'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { Network as NetworkIcon, Terminal, AppWindow, Radar, ArrowLeft } from 'lucide-react'
import PageLoader from '@/components/layout/PageLoader'

const SESSIONS = [
  { n: '01', title: 'Introduction to Networking', icon: NetworkIcon, color: 'var(--color-net)', difficulty: 'Beginner' },
  { n: '02', title: 'Linux Fundamentals & Core Command Line', icon: Terminal, color: 'var(--color-amberx)', difficulty: 'Beginner' },
  { n: '03', title: 'Windows Fundamentals & Privilege Escalation', icon: AppWindow, color: 'var(--color-bluex)', difficulty: 'Intermediate' },
  { n: '04', title: 'Network Reconnaissance & Enumeration', icon: Radar, color: 'var(--color-greenx)', difficulty: 'Intermediate' },
]

/** One page per curriculum domain (/sessions/domain1, /sessions/domain2) -
 *  `domainIndex` is which entry of DOMAINS (src/data/domains.ts) this
 *  instance renders, passed directly from the route in App.tsx rather than
 *  parsed from a `:domainId` param, since /sessions/domain1 needs to stay a
 *  plain literal route (no risk of colliding with any future dynamic
 *  segment under /sessions). */
export default function SessionsDomainPage({ domainIndex }: { domainIndex: number }) {
  const domain = DOMAINS[domainIndex]
  const { currentIndex } = useOverallProgress()
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  const domainIndices = domain.indices.filter((i) => isVisible(SESSION_PROGRESS[i].id))

  return (
    <Layout sessionLabel="Sessions">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-14 pb-16">
        <Link to="/sessions" className="inline-flex items-center gap-1.5 font-mono text-xs text-muted no-underline hover:text-net">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> All domains
        </Link>
        <div className="mt-3 font-mono text-xs uppercase tracking-[2.5px] text-muted"># Sessions</div>
        <h1 className="mt-2.5 mb-1.5 font-display text-3xl font-bold">{domain.title}</h1>
        <p className="mb-8 text-sm text-muted">{domain.subtitle}</p>

        {domainIndices.length === 0 ? (
          <p className="text-sm text-muted">No sessions in this domain are available right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {domainIndices.map((i) => {
              const s = SESSIONS[i]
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
                />
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}

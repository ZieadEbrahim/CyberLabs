import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { Network, Terminal, ArrowRight, BookOpen, AppWindow } from 'lucide-react'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'

const SESSIONS = [
  { id: 'session-1', title: 'Introduction to Networking', icon: Network, color: 'var(--color-net)', category: 'Networking' },
  { id: 'session-2', title: 'Linux Fundamentals & Core Command Line', icon: Terminal, color: 'var(--color-amberx)', category: 'Linux' },
  { id: 'session-3', title: 'Windows Fundamentals & Privilege Escalation', icon: AppWindow, color: 'var(--color-bluex)', category: 'Windows' },
]

export default function ResourcesIndex() {
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()

  return (
    <Layout sessionLabel="Resources">
      <div className="mx-auto max-w-[1100px] px-5.5 pt-14 pb-16">
        <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># Resources</div>
        <h1 className="mt-2.5 mb-2 font-display text-3xl font-bold">Cheat Sheets</h1>
        <p className="mb-8 text-sm text-muted">Pick a session to see its reference tables, plus anything your instructor has added just for your group.</p>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibilityLoading
            ? SESSIONS.map((s) => (
                <div key={s.id} className="h-[150px] animate-pulse rounded-xl border border-line bg-surface" />
              ))
            : SESSIONS.filter((s) => isVisible(s.id)).map((s) => (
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
          ))}
        </div>
      </div>
    </Layout>
  )
}

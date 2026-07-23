import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import Layout from '@/components/layout/Layout'

/** Shown instead of a session's content when an admin has hidden it via the
 *  dashboard's visibility toggle. Soft hide only - see AdminSessions.tsx. */
export default function SessionUnavailable({ sessionLabel }: { sessionLabel: string }) {
  return (
    <Layout sessionLabel={sessionLabel}>
      <div className="mx-auto flex max-w-[600px] flex-col items-center px-5.5 pt-24 pb-16 text-center">
        <Lock aria-hidden="true" className="h-11 w-11 text-net" />
        <div className="mt-4 font-mono text-[13px] uppercase tracking-[2px] text-net"># Not available yet</div>
        <h1 className="mt-2 font-display text-[clamp(24px,3.6vw,32px)] font-bold">This session isn't published yet</h1>
        <p className="mt-3 text-base text-muted">Check back soon, or pick a different session from the list.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110"
        >
          Back to Home
        </Link>
      </div>
    </Layout>
  )
}

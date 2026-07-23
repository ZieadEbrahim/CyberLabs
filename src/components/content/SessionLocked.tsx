import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import Layout from '@/components/layout/Layout'

/** Shown instead of a session's content when the prerequisite session hasn't
 *  been passed yet (its quiz + short-answers/lab answered correctly, not
 *  just clicked through). Bypassed for admins, same as SessionUnavailable. */
export default function SessionLocked({
  sessionLabel,
  prevHref,
  prevTitle,
}: {
  sessionLabel: string
  prevHref: string
  prevTitle: string
}) {
  return (
    <Layout sessionLabel={sessionLabel}>
      <div className="mx-auto flex max-w-[600px] flex-col items-center px-5.5 pt-24 pb-16 text-center">
        <Lock aria-hidden="true" className="h-11 w-11 text-amberx" />
        <div className="mt-4 font-mono text-[13px] uppercase tracking-[2px] text-amberx"># Locked</div>
        <h1 className="mt-2 font-display text-[clamp(24px,3.6vw,32px)] font-bold">Finish the previous session first</h1>
        <p className="mt-3 text-base text-muted">
          This session builds on {prevTitle} - answer its quiz and short answers correctly to unlock it.
        </p>
        <Link
          to={prevHref}
          className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110"
        >
          Go to {prevTitle} →
        </Link>
      </div>
    </Layout>
  )
}

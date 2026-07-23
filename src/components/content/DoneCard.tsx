import { Link } from 'react-router-dom'
import { Satellite } from 'lucide-react'

export default function DoneCard({
  summary,
  footer,
  nextHref,
  nextLabel,
}: {
  summary: string
  footer: string
  nextHref?: string
  nextLabel?: string
}) {
  return (
    <div className="mx-auto max-w-[900px] px-5.5">
      <div className="pb-2.5 pt-10 text-center">
        <Satellite className="mx-auto h-11 w-11 text-net" />
        <h2 className="my-2.5 font-display text-[clamp(24px,3.6vw,34px)]">
          Session <span className="text-net">Complete</span>
        </h2>
      </div>
      <p className="mx-auto max-w-[760px] text-center text-base">{summary}</p>
      <p className="mt-3.5 text-center font-mono text-xs text-muted">{footer}</p>
      {nextHref && nextLabel && (
        <div className="mt-6 text-center">
          <Link
            to={nextHref}
            className="inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110"
          >
            {nextLabel}
          </Link>
        </div>
      )}
    </div>
  )
}

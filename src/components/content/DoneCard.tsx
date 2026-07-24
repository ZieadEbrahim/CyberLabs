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
    <div className="mx-auto max-w-[980px] px-5.5">
      <div className="pb-3 pt-13 text-center">
        <Satellite className="mx-auto h-13 w-13 text-net" />
        <h2 className="my-3 font-display text-[clamp(26px,3.8vw,38px)]">
          Session <span className="text-net">Complete</span>
        </h2>
      </div>
      <p className="mx-auto max-w-[800px] text-center text-[17px]">{summary}</p>
      <p className="mt-4 text-center font-mono text-xs text-muted">{footer}</p>
      {nextHref && nextLabel && (
        <div className="mt-7 text-center">
          <Link
            to={nextHref}
            className="inline-flex items-center rounded-lg bg-net px-7 py-3.5 font-display text-base font-semibold text-white no-underline transition hover:brightness-110"
          >
            {nextLabel}
          </Link>
        </div>
      )}
    </div>
  )
}

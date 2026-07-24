export default function SessionHero({
  eyebrow,
  title,
  accent,
  sub,
  meta,
}: {
  eyebrow: string
  title: string
  accent?: string
  sub: string
  /** e.g. [{value:'9', label:'topics'}, {label:'~23 min read'}] */
  meta: { value?: string; label: string }[]
}) {
  return (
    <header className="px-0 pb-9 pt-13">
      <div className="mx-auto max-w-[980px] px-5.5">
        <div className="font-mono text-[13px] uppercase tracking-[2.5px] text-net">{eyebrow}</div>
        <h1 className="mt-3.5 mb-4 font-display text-[clamp(32px,5.5vw,52px)] leading-tight font-bold">
          {title} {accent && <span className="text-net">{accent}</span>}
        </h1>
        <p className="max-w-[700px] text-[17.5px] text-muted">{sub}</p>
        <div className="mt-6 flex flex-wrap gap-5 font-mono text-[13px] text-muted">
          {meta.map((m, i) => (
            <span key={i}>{m.value && <b className="text-ink">{m.value}</b>} {m.label}</span>
          ))}
        </div>
      </div>
    </header>
  )
}

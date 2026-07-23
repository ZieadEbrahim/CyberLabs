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
    <header className="px-0 pb-7.5 pt-11">
      <div className="mx-auto max-w-[900px] px-5.5">
        <div className="font-mono text-[12.5px] uppercase tracking-[2px] text-net">{eyebrow}</div>
        <h1 className="mt-3 mb-3.5 font-display text-[clamp(28px,5vw,44px)] leading-tight font-bold">
          {title} {accent && <span className="text-net">{accent}</span>}
        </h1>
        <p className="max-w-[640px] text-[16.5px] text-muted">{sub}</p>
        <div className="mt-5.5 flex flex-wrap gap-4.5 font-mono text-xs text-muted">
          {meta.map((m, i) => (
            <span key={i}>{m.value && <b className="text-ink">{m.value}</b>} {m.label}</span>
          ))}
        </div>
      </div>
    </header>
  )
}

interface TocItem {
  num: string | number
  title: string
}

/** A plain native <select> - the simplest, most accessible way to let someone
 *  jump straight to one of a dozen-plus topics without scrolling past all of them. */
export default function SessionToc({ items, onJump }: { items: TocItem[]; onJump: (index: number) => void }) {
  return (
    <div className="-mt-1 mb-2 flex flex-wrap items-center gap-2.5">
      <label htmlFor="session-toc" className="flex-none font-mono text-xs text-muted">
        Jump to topic
      </label>
      <select
        id="session-toc"
        defaultValue=""
        onChange={(e) => {
          const idx = Number(e.target.value)
          if (!Number.isNaN(idx)) onJump(idx)
          e.target.value = ''
        }}
        className="min-w-[180px] flex-1 rounded-lg border border-line bg-surface2 px-3 py-1.5 font-mono text-xs text-ink transition hover:border-net focus-visible:outline focus-visible:outline-2 focus-visible:outline-net sm:flex-none"
      >
        <option value="" disabled>
          Choose a topic…
        </option>
        {items.map((item, i) => (
          <option key={i} value={i}>
            {item.num}. {item.title}
          </option>
        ))}
      </select>
    </div>
  )
}

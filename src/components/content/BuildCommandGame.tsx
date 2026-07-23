import { useState } from 'react'
import { cn } from '@/lib/utils'

interface Part { n: number; t: string }

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function BuildCommandGame({ parts, sentence }: { parts: Part[]; sentence: string }) {
  const [tiles, setTiles] = useState(() => shuffle(parts))
  const [placed, setPlaced] = useState<Set<number>>(new Set())
  const [errTile, setErrTile] = useState<number | null>(null)
  const need = placed.size + 1
  const done = placed.size === parts.length

  function tryPlace(n: number) {
    if (placed.has(n)) return
    if (n === need) {
      setPlaced((prev) => new Set(prev).add(n))
    } else {
      setErrTile(n)
      setTimeout(() => setErrTile(null), 320)
    }
  }
  function restart() {
    setTiles(shuffle(parts))
    setPlaced(new Set())
  }

  return (
    <div className="game mt-4 rounded-md border border-line bg-surface2 p-5.5">
      <div className="flex flex-wrap gap-2 rounded-md border border-dashed border-line p-2.5">
        {tiles.map((p) => (
          <button
            key={p.n}
            disabled={placed.has(p.n)}
            onClick={() => tryPlace(p.n)}
            className={cn(
              'rounded-lg border border-line bg-surface px-3.5 py-2 font-display text-sm font-semibold transition',
              placed.has(p.n) ? 'cursor-default border-greenx bg-greenx/12 text-greenx' : 'hover:-translate-y-0.5 hover:border-net',
              errTile === p.n && 'animate-[shake_.32s]',
            )}
          >
            {p.t}
          </button>
        ))}
      </div>
      <div className="mt-3.5 flex flex-col-reverse gap-1.75">
        {parts.map((p) => (
          <div
            key={p.n}
            className={cn(
              'rounded-lg border border-dashed border-line px-3.5 py-2 text-center font-mono text-xs',
              placed.has(p.n) && 'border-solid border-greenx bg-greenx/10 font-display text-sm font-semibold text-ink',
            )}
          >
            {placed.has(p.n) ? p.t : `piece ${p.n}`}
          </div>
        ))}
      </div>
      <div className="mt-3 font-mono text-xs text-muted">
        {done ? (
          <span className="text-greenx">🎉 <b>Command complete!</b> That {sentence}</span>
        ) : (
          <>Next needed: <b className="text-net">{parts.find((p) => p.n === need)?.t}</b></>
        )}
      </div>
      <button onClick={restart} className="mt-3 rounded-lg border border-net px-3 py-1.5 font-display text-xs text-net">↺ Shuffle &amp; restart</button>
    </div>
  )
}

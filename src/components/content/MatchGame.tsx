import { useState } from 'react'
import { cn } from '@/lib/utils'

interface Card { id: number; key: number; text: string; done: boolean }

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}
function buildDeck(pairs: [string, string][]): Card[] {
  const cards: Omit<Card, 'id'>[] = []
  pairs.forEach(([a, b], i) => { cards.push({ key: i, text: a, done: false }); cards.push({ key: i, text: b, done: false }) })
  return shuffle(cards).map((c, id) => ({ ...c, id }))
}

export default function MatchGame({ pairs }: { pairs: [string, string][] }) {
  const [deck, setDeck] = useState(() => buildDeck(pairs))
  const [flipped, setFlipped] = useState<number[]>([])
  const [locked, setLocked] = useState(false)
  const [moves, setMoves] = useState(0)
  const matched = deck.filter((c) => c.done).length / 2

  function flip(id: number) {
    if (locked) return
    const card = deck.find((c) => c.id === id)!
    if (card.done || flipped.includes(id)) return
    const nextFlipped = [...flipped, id]
    setFlipped(nextFlipped)
    if (nextFlipped.length < 2) return

    setMoves((m) => m + 1)
    const [firstId, secondId] = nextFlipped
    const first = deck.find((c) => c.id === firstId)!
    const second = deck.find((c) => c.id === secondId)!
    if (first.key === second.key) {
      setDeck((prev) => prev.map((c) => (c.id === firstId || c.id === secondId ? { ...c, done: true } : c)))
      setFlipped([])
    } else {
      setLocked(true)
      setTimeout(() => { setFlipped([]); setLocked(false) }, 750)
    }
  }
  function restart() {
    setDeck(buildDeck(pairs))
    setFlipped([]); setLocked(false); setMoves(0)
  }

  return (
    <div className="game mt-4 rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {deck.map((c, i) => {
          const shown = c.done || flipped.includes(c.id)
          return (
            <button
              key={c.id}
              onClick={() => flip(c.id)}
              disabled={c.done}
              aria-label={shown ? undefined : `Card ${i + 1}, face down`}
              className={cn(
                'flex aspect-[1.5] items-center justify-center rounded-lg border border-line bg-surface p-1 text-center font-mono text-sm font-semibold transition',
                shown && !c.done && 'border-bluex bg-bluex/12',
                c.done && 'cursor-default border-greenx bg-greenx/12 text-greenx',
              )}
            >
              {shown ? c.text : <span aria-hidden="true" className="text-xl text-[#4A5F80]">?</span>}
            </button>
          )
        })}
      </div>
      <div className="mt-3.5 font-mono text-[13px] text-muted">
        {matched === pairs.length ? (
          <span className="text-greenx">🎉 <b>All matched in {moves} moves!</b></span>
        ) : (
          <>Moves: <b className="text-net">{moves}</b> · Matched: <b className="text-net">{matched} / {pairs.length}</b></>
        )}
      </div>
      <button onClick={restart} className="mt-3.5 rounded-lg border border-net px-3.5 py-2 font-display text-xs text-net">↺ New board</button>
    </div>
  )
}

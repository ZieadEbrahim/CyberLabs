import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TocItem {
  num: string | number
  title: string
}

/** Always-visible topic list for the session sidebar (desktop only - see
 *  SessionToc for the mobile/compact dropdown equivalent) - HTB Academy/THM
 *  style module index instead of a hidden <select>. `openedIndices` (from
 *  useAccordionRefs) swaps the number badge for a checkmark once a section
 *  has been opened at least once. */
export default function SessionSidebarNav({
  items,
  onJump,
  openedIndices,
}: {
  items: TocItem[]
  onJump: (index: number) => void
  openedIndices?: Set<number>
}) {
  return (
    <nav className="rounded-xl border border-line bg-surface2 p-4 shadow-sm">
      <div className="px-2.5 pb-2.5 font-mono text-[11px] uppercase tracking-[2px] text-muted"># Course Content</div>
      <ol className="flex max-h-[45vh] flex-col gap-1 overflow-y-auto">
        {items.map((item, i) => {
          const done = openedIndices?.has(i)
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => onJump(i)}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm text-muted no-underline transition hover:bg-net/6 hover:text-ink"
              >
                <span
                  className={cn(
                    'flex h-6 w-6 flex-none items-center justify-center rounded-full border font-mono text-[10.5px]',
                    done ? 'border-greenx bg-greenx/10 text-greenx' : 'border-line text-muted',
                  )}
                >
                  {done ? <Check aria-hidden="true" className="h-3 w-3" /> : item.num}
                </span>
                <span className={cn('truncate', done && 'text-ink')}>{item.title}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

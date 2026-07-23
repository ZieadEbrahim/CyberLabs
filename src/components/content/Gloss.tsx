import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Inline glossary term - tap/click to reveal a short definition, works the
 *  same on touch and desktop (no hover-only behavior to miss on mobile).
 *  Closes on outside click, blur, or Escape. */
export default function Gloss({ term, children }: { term: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="cursor-help border-b border-dotted border-muted text-net/90 transition hover:border-net focus-visible:outline focus-visible:outline-2 focus-visible:outline-net"
      >
        {term}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-20 mb-1.5 w-56 -translate-x-1/2 rounded-lg border border-line bg-surface p-2.5 text-left font-sans text-[12.5px] leading-snug font-normal normal-case text-muted shadow-lg"
        >
          {children}
        </span>
      )}
    </span>
  )
}

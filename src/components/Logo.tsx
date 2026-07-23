/**
 * CyberLabs' mark: a hex "cell" framing a hub-and-spoke node graph - reads as
 * both a lab/module (hex) and a network (nodes), the two things the
 * curriculum is actually about. Pure `currentColor` strokes/fills so it can
 * be recolored per-context (cyan on the student site, amber in /admin) just
 * by setting a text color class on the wrapper.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M16 2 L28 9 V23 L16 30 L4 23 V9 Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M16 17 L16 10 M16 17 L10 21 M16 17 L22 21"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="10" r="2" fill="currentColor" />
      <circle cx="10" cy="21" r="2" fill="currentColor" />
      <circle cx="22" cy="21" r="2" fill="currentColor" />
      <circle cx="16" cy="17" r="2.6" fill="currentColor" />
    </svg>
  )
}

import type { ReactNode } from 'react'

/** A dark terminal-output block. Use <Term.hl>/<Term.dim>/<Term.prompt> spans inline via className. */
export default function Term({ children }: { children: ReactNode }) {
  return <div className="term mt-3.5">{children}</div>
}

export function Hl({ children }: { children: ReactNode }) {
  return <span className="text-net">{children}</span>
}
export function Dim({ children }: { children: ReactNode }) {
  return <span className="text-muted">{children}</span>
}
export function Prompt({ children }: { children: ReactNode }) {
  return <span className="text-[#5B7396]">{children}</span>
}

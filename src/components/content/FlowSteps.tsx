import type { ReactNode } from 'react'

interface Step {
  num: string
  color: string
  title: string
  desc: ReactNode
}

/** A connected vertical timeline - used for ARP request/reply, DHCP's DORA, and the TCP handshake. */
export default function FlowSteps({ steps }: { steps: Step[] }) {
  return (
    <figure className="mt-4.5 rounded-md border border-line bg-surface2 p-4.5">
      <div className="flex flex-col">
        {steps.map((s, i) => (
          <div key={i} className="flow-step flex items-start gap-3.5 pb-5 last:pb-0">
            <div
              className="z-1 flex h-8 w-8 flex-none items-center justify-center rounded-full border-2 bg-surface font-display text-[13px] font-bold"
              style={{ borderColor: s.color, color: s.color }}
            >
              {s.num}
            </div>
            <div className="pt-1">
              <b className="block font-display text-[14.5px] text-ink">{s.title}</b>
              <span className="text-[13px] text-muted">{s.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </figure>
  )
}

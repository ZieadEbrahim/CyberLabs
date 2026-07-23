import type { ReactNode } from 'react'

interface Layer {
  label: string
  color: string
}

/** Nested "matryoshka" boxes showing packet encapsulation - Ethernet > IP > TCP > Data. */
export default function EncapNest({
  layers,
  dataLabel,
  dataColor,
  dataContent,
}: {
  layers: Layer[]
  dataLabel: string
  dataColor: string
  dataContent: ReactNode
}) {
  function render(i: number): ReactNode {
    if (i >= layers.length) {
      return (
        <div className="encap-nest data" style={{ borderColor: dataColor }}>
          <span className="encap-label" style={{ color: dataColor }}>{dataLabel}</span>
          {dataContent}
        </div>
      )
    }
    const layer = layers[i]
    return (
      <div className="encap-nest" style={{ borderColor: layer.color }}>
        <span className="encap-label" style={{ color: layer.color }}>{layer.label}</span>
        {render(i + 1)}
      </div>
    )
  }
  return (
    <figure className="mt-4.5 rounded-md border border-line bg-surface2 p-4.5">
      {render(0)}
      <figcaption className="mt-3 text-center font-mono text-xs text-muted">
        Each layer wraps the one before it in its own header - peel it back at the destination and you get the original data again.
      </figcaption>
    </figure>
  )
}

import { useEffect, useRef, useState } from 'react'

export default function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setN(to); return }
    let start: number | null = null
    const dur = 900
    function step(ts: number) {
      if (start === null) start = ts
      const p = Math.min(1, (ts - start) / dur)
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [to])

  return <b className="text-ink tabular-nums">{n}</b>
}

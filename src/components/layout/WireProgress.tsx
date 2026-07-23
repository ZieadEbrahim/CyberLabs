import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Slim top progress wire - tracks how far down the current page you've scrolled. */
export default function WireProgress() {
  const [pct, setPct] = useState(0)
  const location = useLocation()

  useEffect(() => {
    setPct(0)
    function onScroll() {
      const h = document.documentElement
      const p = (h.scrollTop) / ((h.scrollHeight - h.clientHeight) || 1) * 100
      setPct(Math.min(100, Math.max(0, p)))
    }
    window.addEventListener('scroll', onScroll)
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [location.pathname])

  return (
    <div className="wire">
      <div className="fill" style={{ width: pct + '%' }} />
    </div>
  )
}

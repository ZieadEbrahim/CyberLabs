import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import type { SessionRow } from '@/types/api'

/**
 * Reads the admin-controlled `sessions.visible` flag. Defaults every session
 * to visible whenever the fetch fails - a broken backend should never
 * silently lock students out of content. Exposes `loading` explicitly so
 * callers can wait for the real data instead of briefly rendering every
 * session (including hidden ones) before the fetch resolves - without it, a
 * hidden session flashes visible for a moment and then disappears.
 */
export function useSessionVisibility() {
  const [visibility, setVisibility] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    apiGet<SessionRow[]>('/sessions')
      .then((rows) => {
        if (cancelled) return
        setVisibility(Object.fromEntries(rows.map((r) => [r.id, r.visible])))
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  function isVisible(sessionId: string) {
    return visibility[sessionId] !== false
  }

  return { isVisible, loading }
}

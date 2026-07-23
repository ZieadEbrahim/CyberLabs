import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import type { GroupAnnouncementResponse } from '@/types/api'

/** Read-only - students never write this, only their instructor does
 *  (via the admin-only endpoints in groups.ts). Empty string if the
 *  student has no group, or their group has no announcement for this
 *  session yet. */
export function useSessionAnnouncement(sessionId: string) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    apiGet<GroupAnnouncementResponse>(`/announcements/${sessionId}`)
      .then((data) => {
        if (!cancelled) setContent(data.content)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [sessionId])

  return { content, loading }
}

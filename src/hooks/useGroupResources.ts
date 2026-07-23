import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import type { GroupResource } from '@/types/api'

/** Read-only - an instructor's own curated resources for their group on a
 *  session, added via the admin-only endpoints in groups.ts. Empty array if
 *  the viewer has no group, or their group has none for this session. */
export function useGroupResources(sessionId: string) {
  const [resources, setResources] = useState<GroupResource[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    apiGet<GroupResource[]>(`/group-resources/${sessionId}`)
      .then((data) => {
        if (!cancelled) setResources(data)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [sessionId])

  return { resources, loading }
}

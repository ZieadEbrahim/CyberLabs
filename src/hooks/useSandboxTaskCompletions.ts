import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'

/** This student's own completed sandbox/recon-sandbox/win-sandbox task ids -
 *  read-only, fetched once per mount. Powers the "real tasks count toward
 *  completion" logic for sessions that set `sandboxTaskIds` in
 *  src/data/progress.ts (currently just session-4). */
export function useSandboxTaskCompletions() {
  const [taskIds, setTaskIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    apiGet<string[]>('/progress/sandbox-tasks')
      .then((data) => {
        if (!cancelled) setTaskIds(data)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { taskIds, loading }
}

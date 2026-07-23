import { useEffect, useRef, useState } from 'react'
import { apiGet, apiPut } from '@/lib/api'
import type { SessionNoteResponse } from '@/types/api'

const SAVE_DEBOUNCE_MS = 900

/**
 * Private per-student scratchpad for one session - fetches the caller's own
 * note on mount, saves changes debounced (same timing as FIB autosave in
 * useCloudSync). Nobody else can ever read or write this note - the backend
 * scopes every query to the signed-in user's id, never a passed-in one.
 */
export function useSessionNotes(sessionId: string) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const loaded = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    loaded.current = false
    setLoading(true)
    apiGet<SessionNoteResponse>(`/notes/${sessionId}`)
      .then((data) => {
        if (cancelled) return
        setContent(data.content)
      })
      .catch(() => {})
      .finally(() => {
        if (cancelled) return
        loaded.current = true
        setLoading(false)
      })
    return () => {
      cancelled = true
      window.clearTimeout(timer.current)
    }
  }, [sessionId])

  function updateContent(next: string) {
    setContent(next)
    if (!loaded.current) return
    window.clearTimeout(timer.current)
    setSaving(true)
    timer.current = window.setTimeout(() => {
      apiPut(`/notes/${sessionId}`, { content: next })
        .catch(() => {})
        .finally(() => setSaving(false))
    }, SAVE_DEBOUNCE_MS)
  }

  return { content, setContent: updateContent, loading, saving }
}

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { apiGet, apiPost } from '@/lib/api'
import { calcStreak, localDateStr, type StreakResult } from '@/lib/streakCalc'

/**
 * Self-contained: logs today's visit (upsert, so revisiting the same day is
 * a no-op) then reads the full history back and computes the streak - all
 * in one hook, so there's no race with a separate writer. Only mounted on
 * Profile, so a day only counts once the student actually looks at their
 * stats (arguably more meaningful than counting every page load app-wide).
 */
export function useStreak() {
  const { user } = useAuth()
  const [streak, setStreak] = useState<StreakResult>({ current: 0, longest: 0 })
  const [dates, setDates] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    let cancelled = false
    const today = localDateStr()

    async function run() {
      try {
        await apiPost('/activity', { date: today })
        const activeDates = await apiGet<string[]>('/activity')
        if (cancelled) return
        setDates(activeDates)
        setStreak(calcStreak(activeDates, today))
      } catch (err) {
        console.error('[CyberLabs] streak:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [user])

  return { ...streak, dates, loading }
}

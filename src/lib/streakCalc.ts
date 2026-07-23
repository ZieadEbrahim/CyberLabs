export interface StreakResult {
  current: number
  longest: number
}

/** YYYY-MM-DD in the *local* calendar day - a streak should roll over at the
 *  student's own midnight, not UTC's, so this deliberately isn't toISOString(). */
export function localDateStr(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Stable day-index for a YYYY-MM-DD string, via Date.UTC so DST transitions
 *  in the reader's timezone can never throw the day-difference math off. */
function dayIndex(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000
}

/**
 * `dates` need not be sorted or deduplicated. `today` defaults to the local
 * calendar day - pass it explicitly in tests for deterministic results.
 *
 * `current`: consecutive days ending today, OR ending yesterday (a streak
 * stays "alive" until the student's day actually runs out, same as most
 * streak trackers - opening the app once tomorrow doesn't retroactively
 * break today's count while today is still in progress).
 * `longest`: longest consecutive run anywhere in the history, for badges
 * that should stay earned even after a streak later breaks.
 */
export function calcStreak(dates: string[], today: string = localDateStr()): StreakResult {
  const days = Array.from(new Set(dates.map(dayIndex))).sort((a, b) => a - b)
  if (days.length === 0) return { current: 0, longest: 0 }

  let longest = 1
  let run = 1
  for (let i = 1; i < days.length; i++) {
    run = days[i] === days[i - 1] + 1 ? run + 1 : 1
    if (run > longest) longest = run
  }

  const todayIdx = dayIndex(today)
  const daySet = new Set(days)
  const anchor = daySet.has(todayIdx) ? todayIdx : daySet.has(todayIdx - 1) ? todayIdx - 1 : null
  let current = 0
  if (anchor !== null) {
    current = 1
    let cursor = anchor - 1
    while (daySet.has(cursor)) {
      current++
      cursor--
    }
  }

  return { current, longest }
}

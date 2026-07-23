import { localDateStr } from '@/lib/streakCalc'

const WEEKS = 18 // ~4.5 months - enough to read as a real history without needing to scroll

/** GitHub-style contribution calendar - one column per week, one cell per
 *  day, filled in for any day the student was active. `dates` are plain
 *  'YYYY-MM-DD' strings from GET /api/activity (see useStreak). */
export default function ActivityCalendar({ dates }: { dates: string[] }) {
  const activeDays = new Set(dates)
  const today = new Date()
  // Start of the grid: back up to the most recent Sunday, then further back
  // by (WEEKS - 1) full weeks, so today always lands in the last column.
  const start = new Date(today)
  start.setDate(start.getDate() - start.getDay() - (WEEKS - 1) * 7)

  const columns: Date[][] = []
  const cursor = new Date(start)
  for (let w = 0; w < WEEKS; w++) {
    const column: Date[] = []
    for (let d = 0; d < 7; d++) {
      column.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    columns.push(column)
  }

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-1">
        {columns.map((column, ci) => (
          <div key={ci} className="flex flex-col gap-1">
            {column.map((day, di) => {
              const key = localDateStr(day)
              const isFuture = day > today
              const active = !isFuture && activeDays.has(key)
              return (
                <div
                  key={di}
                  title={`${key}${active ? ' - active' : ''}`}
                  className={
                    isFuture
                      ? 'h-3 w-3 rounded-sm bg-transparent'
                      : active
                        ? 'h-3 w-3 rounded-sm bg-greenx'
                        : 'h-3 w-3 rounded-sm bg-line'
                  }
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[11px] text-muted">
        <span>Less</span>
        <span className="h-3 w-3 rounded-sm bg-line" />
        <span className="h-3 w-3 rounded-sm bg-greenx" />
        <span>More</span>
      </div>
    </div>
  )
}

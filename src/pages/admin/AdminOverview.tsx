import { useOutletContext } from 'react-router-dom'
import { SESSION_PROGRESS } from '@/data/progress'
import { calcSessionProgress } from '@/lib/progressCalc'
import type { AdminOutletContext } from './AdminLayout'

const SESSION_TITLES = ['Introduction to Networking']

export default function AdminOverview() {
  const { students, quizRows, fibRows } = useOutletContext<AdminOutletContext>()

  const stats = SESSION_PROGRESS.map((def, i) => {
    let started = 0
    let completed = 0
    let pctSum = 0
    for (const student of students) {
      const quizRow = quizRows.find((r) => r.user_id === student.id && r.quiz_id === def.quizId)
      const fibRow = fibRows.find((r) => r.user_id === student.id && r.fib_id === def.secondaryId)
      const { pct, complete, started: hasStarted } = calcSessionProgress(
        quizRow?.picks ?? {},
        quizRow?.correct ?? {},
        fibRow?.correct ?? {},
        def,
      )
      if (hasStarted) started++
      if (complete) completed++
      pctSum += pct
    }
    const avgPct = students.length ? Math.round(pctSum / students.length) : 0
    return { def, title: SESSION_TITLES[i], started, completed, avgPct }
  })

  return (
    <div className="flex flex-col gap-5">
      <div className="mb-1 font-display text-2xl font-bold text-ink">Overview</div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {stats.map((s) => (
          <div key={s.def.href} className="rounded-xl border border-line bg-surface2 p-4.5">
            <h3 className="font-display text-base text-net">{s.title}</h3>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="font-mono text-xl font-bold text-ink">{s.started}</div>
                <div className="font-mono text-[11px] text-muted">started</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-greenx">{s.completed}</div>
                <div className="font-mono text-[11px] text-muted">completed</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-net">{s.avgPct}%</div>
                <div className="font-mono text-[11px] text-muted">avg progress</div>
              </div>
            </div>
            <div className="mt-2.5 text-center font-mono text-[11px] text-muted">
              out of {students.length} student{students.length === 1 ? '' : 's'}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

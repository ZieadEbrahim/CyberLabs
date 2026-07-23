import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ChevronDown, RotateCcw, Search, Trash2 } from 'lucide-react'
import { apiDelete } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { SESSION_PROGRESS, type SessionProgressDef } from '@/data/progress'
import { calcSessionProgress } from '@/lib/progressCalc'
import { cn, formatLastLogin } from '@/lib/utils'
import type { AdminOutletContext } from './AdminLayout'

const SESSION_TITLES = ['Session 1', 'Session 2', 'Session 3', 'Session 4']

export default function AdminStudents() {
  const { students, quizRows, fibRows, groups, reload } = useOutletContext<AdminOutletContext>()
  const { role } = useAuth()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [resetting, setResetting] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return students
    return students.filter(
      (s) => s.email.toLowerCase().includes(term) || (s.username ?? '').toLowerCase().includes(term),
    )
  }, [students, search])

  async function resetSession(studentId: string, def: SessionProgressDef) {
    if (!window.confirm("Reset this student's progress on this session? This can't be undone.")) return
    const key = studentId + def.quizId
    setResetting(key)
    const params = new URLSearchParams({ quizId: def.quizId, fibId: def.secondaryId })
    await apiDelete(`/admin/students/${studentId}/progress?${params}`)
    setResetting(null)
    reload()
  }

  async function deleteAccount(student: { id: string; email: string }) {
    if (!window.confirm(`Permanently delete ${student.email}'s account? This can't be undone.`)) return
    setDeleting(student.id)
    await apiDelete(`/admin/accounts/${student.id}`)
    setDeleting(null)
    reload()
  }

  if (students.length === 0) {
    return <p className="text-sm text-muted">No students have signed up yet.</p>
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-display text-2xl font-bold text-ink">Students</div>
        <label className="relative flex-1 sm:max-w-xs">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email or username…"
            className="w-full rounded-lg border border-line bg-well py-2 pl-9 pr-3 text-sm text-ink outline-none transition focus:border-net"
          />
        </label>
      </div>
      {filteredStudents.length === 0 && (
        <p className="text-sm text-muted">No students match "{search}".</p>
      )}
      <div className="flex flex-col gap-2.5">
        {filteredStudents.map((student) => {
          const isOpen = expanded === student.id
          return (
            <div key={student.id} className="rounded-xl border border-line bg-surface2">
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  onClick={() => setExpanded(isOpen ? null : student.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <span className="flex-1 truncate text-sm text-ink">
                    {student.display_name || student.email}
                  </span>
                  {student.group_id && (
                    <span className="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[11px] text-muted md:inline">
                      {groups.find((g) => g.id === student.group_id)?.name ?? 'Unknown group'}
                    </span>
                  )}
                  <span className="hidden font-mono text-xs text-muted sm:inline">{student.email}</span>
                  {student.username && (
                    <span className="hidden font-mono text-xs text-net md:inline">@{student.username}</span>
                  )}
                  <span className="hidden font-mono text-[11px] text-muted lg:inline" title="Last login">
                    {formatLastLogin(student.last_login)}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn('h-4 w-4 flex-none text-muted transition-transform', isOpen && 'rotate-180')}
                  />
                </button>
                {role === 'super_admin' && (
                  <button
                    onClick={() => deleteAccount(student)}
                    disabled={deleting === student.id}
                    title="Delete this student's account"
                    aria-label={`Delete ${student.email}'s account`}
                    className="rounded-xl border border-line p-1.5 text-muted transition hover:border-redx hover:text-redx disabled:opacity-45"
                  >
                    <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {isOpen && (
                <div className="border-t border-line px-4 py-3.5">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {SESSION_PROGRESS.map((def, i) => {
                      const quizRow = quizRows.find((r) => r.user_id === student.id && r.quiz_id === def.quizId)
                      const fibRow = fibRows.find((r) => r.user_id === student.id && r.fib_id === def.secondaryId)
                      const { pct, complete, started } = calcSessionProgress(
                        quizRow?.picks ?? {},
                        quizRow?.correct ?? {},
                        fibRow?.correct ?? {},
                        def,
                      )
                      const key = student.id + def.quizId
                      return (
                        <div
                          key={def.href}
                          className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5"
                        >
                          <span className="flex-1 font-mono text-xs text-ink">{SESSION_TITLES[i]}</span>
                          <span
                            className={cn(
                              'font-mono text-xs',
                              complete ? 'text-greenx' : started ? 'text-amberx' : 'text-muted',
                            )}
                          >
                            {complete ? 'Complete' : started ? `${pct}%` : '-'}
                          </span>
                          {started && (
                            <button
                              onClick={() => resetSession(student.id, def)}
                              disabled={resetting === key}
                              title="Reset this student's progress on this session"
                              aria-label={`Reset ${student.email}'s progress on ${SESSION_TITLES[i]}`}
                              className="rounded-xl border border-line p-1.5 text-muted transition hover:border-redx hover:text-redx disabled:opacity-45"
                            >
                              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

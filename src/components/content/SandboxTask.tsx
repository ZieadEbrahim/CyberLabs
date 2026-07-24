import { useEffect, useState } from 'react'
import { apiGet, apiPost } from '@/lib/api'
import { CheckCircle2, ClipboardCheck, Lightbulb, Loader2, XCircle, Zap } from 'lucide-react'

interface TaskInfo {
  title: string
  instructions: string
  hint: string
  difficulty: 'easy' | 'medium'
  points: number
  completed: boolean
}

/** A practical task graded for real against the student's own sandbox -
 *  either a real Docker container (server/src/routes/sandbox.ts, `apiBase`
 *  default `/sandbox`) or the scripted Windows shell (`/win-sandbox`) -
 *  nothing here is a client-side answer check either way. Correct answers
 *  add real points to the leaderboard, same as a quiz/FIB question. */
export default function SandboxTask({ taskId, apiBase = '/sandbox' }: { taskId: string; apiBase?: string }) {
  const [info, setInfo] = useState<TaskInfo | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null)
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    apiGet<TaskInfo>(`${apiBase}/tasks/${taskId}`)
      .then(setInfo)
      .catch(() => {})
  }, [taskId, apiBase])

  async function check() {
    setChecking(true)
    setResult(null)
    try {
      const res = await apiPost<{ correct: boolean }>(`${apiBase}/tasks/${taskId}/check`)
      setResult(res.correct ? 'correct' : 'incorrect')
      if (res.correct) setInfo((prev) => (prev ? { ...prev, completed: true } : prev))
    } catch {
      setResult('incorrect')
    } finally {
      setChecking(false)
    }
  }

  if (!info) return null

  const done = info.completed || result === 'correct'

  return (
    <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
      <h3 className="flex flex-wrap items-center gap-3 font-display text-xl">
        <ClipboardCheck aria-hidden="true" className="h-5.5 w-5.5 text-net" /> {info.title}
        <span
          className={
            'rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider ' +
            (info.difficulty === 'easy'
              ? 'border-greenx/40 bg-greenx/12 text-greenx'
              : 'border-amberx/40 bg-amberx/12 text-amberx')
          }
        >
          {info.difficulty}
        </span>
        <span className="ml-auto flex items-center gap-1 rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">
          <Zap aria-hidden="true" className="h-3 w-3" /> {info.points} pt{info.points === 1 ? '' : 's'}
        </span>
      </h3>
      <p className="mt-2.5 max-w-[760px] text-[15px] text-muted">{info.instructions}</p>

      {!showHint && (
        <button
          type="button"
          onClick={() => setShowHint(true)}
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-muted transition hover:text-net"
        >
          <Lightbulb aria-hidden="true" className="h-3.5 w-3.5" /> Show hint
        </button>
      )}
      {showHint && (
        <p className="mt-3.5 flex items-start gap-2 rounded-lg border border-net/25 bg-net/8 px-4 py-3 text-sm text-ink">
          <Lightbulb aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-net" /> {info.hint}
        </p>
      )}

      <div className="mt-4.5 flex items-center gap-3">
        {done ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-greenx/40 bg-greenx/10 px-4 py-2.5 font-display text-sm text-greenx">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" /> Completed - points earned
          </span>
        ) : (
          <button
            type="button"
            onClick={check}
            disabled={checking}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4.5 py-2.5 font-display text-sm text-ink transition hover:border-net hover:text-net disabled:opacity-60"
          >
            {checking ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <ClipboardCheck aria-hidden="true" className="h-4 w-4" />}
            {checking ? 'Checking your sandbox…' : 'Check'}
          </button>
        )}
        {result === 'incorrect' && !done && (
          <span className="inline-flex items-center gap-1.5 text-sm text-redx">
            <XCircle aria-hidden="true" className="h-4 w-4" /> Not quite yet - make sure the sandbox is running and the task is done, then check again.
          </span>
        )}
      </div>
    </div>
  )
}

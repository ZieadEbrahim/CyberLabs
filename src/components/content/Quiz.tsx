import { useMemo, useRef } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { quizSchema, type QuizQuestion } from '@/data/schemas'
import { usePracticeStore } from '@/store/practiceStore'
import { cn } from '@/lib/utils'

const EMPTY_PICKS: Record<number, number> = {}
const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

function scoreMessage(correct: number, total: number) {
  if (correct === total) return "Clean sweep - you were paying attention. 🏆"
  if (correct >= Math.ceil(total * 0.6)) return "Solid - the fundamentals are sticking. 💪"
  return "No worries - scroll back up and skim the sections you missed. 📚"
}

export default function Quiz({ id, questions }: { id: string; questions: QuizQuestion[] }) {
  // Validated once per mount - a malformed question (wrong option count,
  // out-of-range answer index) throws loudly here instead of misbehaving silently.
  const valid = useMemo(() => quizSchema.parse(questions), [questions])
  // Read the raw (possibly-undefined) slice first, and fall back to a stable
  // empty object *outside* the selector - a selector that returns `x ?? {}`
  // hands back a brand-new object on every read, which breaks zustand's
  // reference-equality check and causes an infinite render loop.
  const quizState = usePracticeStore((s) => s.quizzes[id])
  const picks = quizState?.picks ?? EMPTY_PICKS
  const pickAnswer = usePracticeStore((s) => s.pickQuizAnswer)
  const resetQuiz = usePracticeStore((s) => s.resetQuiz)
  const bannerRef = useRef<HTMLDivElement>(null)

  const answered = Object.keys(picks).length
  const correct = Object.entries(picks).filter(([qi, oi]) => valid[Number(qi)].a === oi).length
  const done = answered === valid.length

  function choose(qi: number, oi: number) {
    if (picks[qi] !== undefined) return
    pickAnswer(id, qi, oi, oi === valid[qi].a)
    if (answered + 1 === valid.length) {
      setTimeout(() => bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
    }
  }

  return (
    <div className="grid gap-4.5">
      {valid.map((item, qi) => {
        const picked = picks[qi]
        const isAnswered = picked !== undefined
        const isCorrectPick = isAnswered && picked === item.a
        // Once the whole quiz is done, nothing is "pending" anymore even
        // for the rare case a question was never touched (shouldn't happen,
        // `done` requires every index to have a pick, but stay defensive).
        const pending = !isAnswered && !done
        return (
          <div
            key={qi}
            className={cn(
              'rounded-xl border bg-surface2 p-5.5 shadow-sm transition-colors',
              pending ? 'border-amberx/45 ring-1 ring-amberx/15' : 'border-line',
            )}
          >
            <div className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full font-mono text-xs font-semibold',
                  isAnswered
                    ? isCorrectPick
                      ? 'bg-greenx/15 text-greenx'
                      : 'bg-redx/15 text-redx'
                    : pending
                      ? 'bg-amberx/15 text-amberx'
                      : 'bg-line text-muted',
                )}
              >
                {isAnswered ? isCorrectPick ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" /> : qi + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display text-[16.5px]">{item.q}</h4>
                  {pending && (
                    <span className="rounded-full border border-amberx/40 bg-amberx/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amberx">
                      Not answered
                    </span>
                  )}
                </div>

                <div className="mt-3 grid gap-2.5">
                  {item.o.map((opt, oi) => {
                    const isRight = oi === item.a
                    const isPicked = oi === picked
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => choose(qi, oi)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-left font-sans text-[15px] text-ink transition-all hover:border-net focus-visible:outline focus-visible:outline-2 focus-visible:outline-net',
                          isAnswered && isRight && 'border-greenx bg-greenx/12',
                          isAnswered && isPicked && !isRight && 'border-redx bg-redx/10',
                        )}
                      >
                        <span className="flex h-5.5 w-5.5 flex-none items-center justify-center rounded-full border border-line font-mono text-[11px] text-muted">
                          {OPTION_LABELS[oi]}
                        </span>
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {isAnswered && (
                  <div className="mt-3 border-l-2 border-net pl-3.5 text-sm text-muted">ℹ {item.w}</div>
                )}
              </div>
            </div>
          </div>
        )
      })}
      {done && (
        <div ref={bannerRef} className="mt-2 rounded-xl border border-net bg-net/8 p-6.5 text-center font-display shadow-md">
          <div className="text-3xl font-bold text-net">{correct} / {valid.length}</div>
          <div className="mt-1 text-sm text-ink">{scoreMessage(correct, valid.length)}</div>
          <button
            type="button"
            onClick={() => resetQuiz(id)}
            className="mt-3.5 rounded-lg border border-net px-4 py-2 font-display text-xs text-net transition hover:bg-net/10"
          >
            ↺ Retake quiz
          </button>
        </div>
      )}
      {!done && (
        <div className="sticky bottom-3.5 mt-3 flex items-center gap-3.5 rounded-xl border border-line bg-surface2/95 px-4.5 py-3 font-mono text-[13px] shadow-sm backdrop-blur-md">
          <span className="text-muted">Answered</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-gradient-to-r from-amberx to-net transition-all" style={{ width: (answered / valid.length) * 100 + '%' }} />
          </div>
          <span><b className="text-net">{answered}</b>/{valid.length}</span>
        </div>
      )}
    </div>
  )
}

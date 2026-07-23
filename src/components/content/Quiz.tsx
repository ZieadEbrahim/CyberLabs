import { useMemo, useRef } from 'react'
import { quizSchema, type QuizQuestion } from '@/data/schemas'
import { usePracticeStore } from '@/store/practiceStore'

const EMPTY_PICKS: Record<number, number> = {}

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
    <div>
      {valid.map((item, qi) => {
        const picked = picks[qi]
        const isAnswered = picked !== undefined
        return (
          <div key={qi} className="mt-4 border-t border-line pt-4 first:mt-0 first:border-t-0 first:pt-0">
            <h4 className="mb-2.5 font-display text-[15px]">{qi + 1}. {item.q}</h4>
            <div className="grid gap-2">
              {item.o.map((opt, oi) => {
                const isRight = oi === item.a
                const isPicked = oi === picked
                let cls = 'w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-left font-sans text-sm text-ink transition-all hover:border-net focus-visible:outline focus-visible:outline-2 focus-visible:outline-net'
                if (isAnswered && isRight) cls += ' border-greenx bg-greenx/12'
                else if (isAnswered && isPicked && !isRight) cls += ' border-redx bg-redx/10'
                return (
                  <button key={oi} type="button" className={cls} onClick={() => choose(qi, oi)}>
                    {opt}
                  </button>
                )
              })}
            </div>
            {isAnswered && (
              <div className="mt-2.5 border-l-2 border-net pl-3 text-[13.5px] text-muted">ℹ {item.w}</div>
            )}
          </div>
        )
      })}
      {done && (
        <div ref={bannerRef} className="mt-5 rounded-md border border-net bg-net/8 p-4.5 text-center font-display">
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
        <div className="sticky bottom-3.5 mt-6.5 flex items-center gap-3.5 rounded-xl border border-line bg-surface/95 px-4.5 py-3 font-mono text-[13px] backdrop-blur-md">
          <span>Answered</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-gradient-to-r from-net to-greenx transition-all" style={{ width: (answered / valid.length) * 100 + '%' }} />
          </div>
          <span><b className="text-net">{answered}</b>/{valid.length}</span>
        </div>
      )}
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { fibSchema, answersMatch, type FibQuestion } from '@/data/schemas'
import { usePracticeStore } from '@/store/practiceStore'
import { cn } from '@/lib/utils'

export default function FillInBlank({ id, questions }: { id: string; questions: FibQuestion[] }) {
  const valid = fibSchema.parse(questions)
  const progress = usePracticeStore((s) => s.fibs[id])
  const setFibValue = usePracticeStore((s) => s.setFibValue)
  const timers = useRef<Record<number, number>>({})
  const done = valid.every((_, qi) => progress?.correct[qi] === true)

  useEffect(() => () => {
    Object.values(timers.current).forEach((t) => window.clearTimeout(t))
  }, [])

  function onChange(qi: number, value: string) {
    // clear any prior grading verdict while the user is actively typing —
    // `undefined` (not `false`) so we don't flash a wrong-answer state mid-keystroke
    setFibValue(id, qi, value, undefined)
    window.clearTimeout(timers.current[qi])
    timers.current[qi] = window.setTimeout(() => grade(qi, value), 900)
  }
  function grade(qi: number, value: string) {
    if (!value.trim()) { setFibValue(id, qi, value, undefined); return }
    setFibValue(id, qi, value, answersMatch(value, valid[qi].answer))
  }

  return (
    <div className="grid gap-4.5">
      {valid.map((item, qi) => {
        const value = progress?.values[qi] ?? ''
        const verdict = progress?.correct[qi] // undefined | true | false
        const isCorrect = verdict === true
        const isWrong = verdict === false
        const pending = !isCorrect && !done
        return (
          <div
            key={qi}
            className={cn(
              'rounded-xl border bg-surface2 p-5.5 shadow-sm transition-colors',
              pending && !value.trim() ? 'border-amberx/45 ring-1 ring-amberx/15' : 'border-line',
            )}
          >
            <div className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full font-mono text-xs font-semibold',
                  isCorrect
                    ? 'bg-greenx/15 text-greenx'
                    : isWrong
                      ? 'bg-redx/15 text-redx'
                      : pending
                        ? 'bg-amberx/15 text-amberx'
                        : 'bg-line text-muted',
                )}
              >
                {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : isWrong ? <XCircle className="h-4 w-4" /> : qi + 1}
              </span>

              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <div className="flex w-full flex-wrap items-center gap-2">
                  <label className="text-[15.5px] text-ink">{item.q}</label>
                  {pending && !value.trim() && (
                    <span className="rounded-full border border-amberx/40 bg-amberx/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amberx">
                      Not answered
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={value}
                  onChange={(e) => onChange(qi, e.target.value)}
                  onBlur={() => { window.clearTimeout(timers.current[qi]); grade(qi, value) }}
                  className={cn(
                    'min-w-[200px] flex-1 rounded-lg border border-line bg-well px-4 py-3 font-mono text-sm text-ink transition-colors focus:border-transparent focus:outline focus:outline-2 focus:outline-net',
                    isCorrect && 'border-greenx bg-greenx/8',
                    isWrong && 'border-redx',
                  )}
                />
                <div className={cn('min-h-[18px] w-full font-mono text-[13px]', isCorrect && 'text-greenx', isWrong && 'text-redx')}>
                  {isCorrect ? '✓ Correct' : isWrong ? '✗ Not quite - try again' : ''}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

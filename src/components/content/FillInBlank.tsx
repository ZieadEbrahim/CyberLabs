import { useEffect, useRef } from 'react'
import { fibSchema, answersMatch, type FibQuestion } from '@/data/schemas'
import { usePracticeStore } from '@/store/practiceStore'
import { cn } from '@/lib/utils'

export default function FillInBlank({ id, questions }: { id: string; questions: FibQuestion[] }) {
  const valid = fibSchema.parse(questions)
  const progress = usePracticeStore((s) => s.fibs[id])
  const setFibValue = usePracticeStore((s) => s.setFibValue)
  const timers = useRef<Record<number, number>>({})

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
    <div>
      {valid.map((item, qi) => {
        const value = progress?.values[qi] ?? ''
        const verdict = progress?.correct[qi] // undefined | true | false
        const isCorrect = verdict === true
        const isWrong = verdict === false
        return (
          <div key={qi} className="mt-4 border-t border-line pt-4 first:mt-0 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="w-full text-[14.5px] text-ink">{qi + 1}. {item.q}</label>
              <input
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={value}
                onChange={(e) => onChange(qi, e.target.value)}
                onBlur={() => { window.clearTimeout(timers.current[qi]); grade(qi, value) }}
                className={cn(
                  'min-w-[200px] flex-1 rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net',
                  isCorrect && 'border-greenx bg-greenx/8',
                )}
              />
              <div className={cn('min-h-[18px] w-full font-mono text-[13px]', isCorrect && 'text-greenx', isWrong && 'text-redx')}>
                {isCorrect ? '✓ Correct' : isWrong ? '✗ Not quite - try again' : ''}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

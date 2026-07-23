import { useEffect, useRef } from 'react'
import { Check } from 'lucide-react'
import { answersMatch } from '@/data/schemas'
import { usePracticeStore } from '@/store/practiceStore'
import { cn } from '@/lib/utils'

export interface LabTaskDef {
  num: number
  title: string
  body: React.ReactNode
  placeholder: string
  answer: string
  hint: React.ReactNode
}

/** Reuses the same fib-progress store shape as FillInBlank - a lab task is just a fill-in-blank with hints and a progress bar. */
export default function Lab({ id, tasks }: { id: string; tasks: LabTaskDef[] }) {
  const progress = usePracticeStore((s) => s.fibs[id])
  const setFibValue = usePracticeStore((s) => s.setFibValue)
  const timers = useRef<Record<number, number>>({})

  useEffect(() => () => { Object.values(timers.current).forEach((t) => window.clearTimeout(t)) }, [])

  function onChange(qi: number, value: string) {
    setFibValue(id, qi, value, undefined)
    window.clearTimeout(timers.current[qi])
    timers.current[qi] = window.setTimeout(() => grade(qi, value), 900)
  }
  function grade(qi: number, value: string) {
    if (!value.trim()) { setFibValue(id, qi, value, undefined); return }
    setFibValue(id, qi, value, answersMatch(value, tasks[qi].answer))
  }

  const done = tasks.reduce((n, _t, i) => n + (progress?.correct[i] === true ? 1 : 0), 0)

  return (
    <div>
      {tasks.map((t, qi) => {
        const value = progress?.values[qi] ?? ''
        const verdict = progress?.correct[qi]
        const isCorrect = verdict === true
        const isWrong = verdict === false
        return (
          <div key={qi} className="mt-4 overflow-hidden rounded-md border border-line bg-surface">
            <div className="flex items-center gap-3 bg-surface2 px-4.5 py-3.5">
              <span className="whitespace-nowrap rounded-lg border border-net bg-bg px-2.5 py-1 font-mono text-xs text-net">TASK {t.num}</span>
              <h3 className="flex-1 font-display text-[17px]">{t.title}</h3>
              {isCorrect && <Check className="h-4.5 w-4.5 flex-none text-greenx" />}
            </div>
            <div className="p-4.5">
              {t.body}
              <div className="mt-3.5 flex flex-wrap gap-2.5">
                <label className="w-full font-mono text-xs text-amberx">answer › {t.placeholder}</label>
                <input
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={t.placeholder}
                  value={value}
                  onChange={(e) => onChange(qi, e.target.value)}
                  onBlur={() => { window.clearTimeout(timers.current[qi]); grade(qi, value) }}
                  className={cn(
                    'min-w-[200px] flex-1 rounded-lg border border-line bg-well px-3.5 py-2.5 font-mono text-sm text-ink focus:border-transparent focus:outline focus:outline-2 focus:outline-net',
                    isCorrect && 'border-greenx bg-greenx/8',
                  )}
                />
                <div className={cn('min-h-[18px] w-full font-mono text-[13px]', isCorrect && 'text-greenx', isWrong && 'text-redx')}>
                  {isCorrect ? '✓ Correct - flag captured!' : isWrong ? '✗ Not quite - check the output again.' : ''}
                </div>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer font-mono text-xs text-bluex">💡 Hint</summary>
                <p className="mt-1.5 text-[13.5px] text-muted">{t.hint}</p>
              </details>
            </div>
          </div>
        )
      })}
      <div className="sticky bottom-3.5 mt-6.5 flex items-center gap-3.5 rounded-xl border border-line bg-surface/95 px-4.5 py-3 font-mono text-[13px] backdrop-blur-md">
        <span>Lab progress</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-gradient-to-r from-net to-greenx transition-all" style={{ width: (done / tasks.length) * 100 + '%' }} />
        </div>
        <span><b className="text-net">{done}</b>/{tasks.length}</span>
      </div>
    </div>
  )
}

import { Fragment, useRef, useState } from 'react'
import { ArrowRight, Play, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

const COMMANDS = ['cat access.log', 'grep "404"', 'wc -l']
const STEPS = [
  { hotIdx: 0, arrowIdx: -1, msg: <><b className="text-net">cat access.log</b> reads the whole log file and writes every line to stdout.</> },
  { hotIdx: 1, arrowIdx: 0, msg: <>That output becomes <b className="text-net">grep "404"</b>'s stdin - only lines containing "404" pass through.</> },
  { hotIdx: 2, arrowIdx: 1, msg: <>Those matching lines become <b className="text-net">wc -l</b>'s stdin - it counts them and prints a single number.</> },
]

export default function PipelineSimulator() {
  const [running, setRunning] = useState(false)
  const [hot, setHot] = useState<{ cmd: number; arrow: number }>({ cmd: -1, arrow: -1 })
  const [log, setLog] = useState<React.ReactNode[]>(['Ready. Hit ', <b key="b">Run pipeline</b>, ' to begin. ▶'])
  const logRef = useRef<HTMLDivElement>(null)

  async function run() {
    setRunning(true)
    setLog([])
    for (const step of STEPS) {
      setHot({ cmd: step.hotIdx, arrow: step.arrowIdx })
      setLog((prev) => [...prev, <div key={prev.length}>{step.msg}</div>])
      await new Promise((r) => setTimeout(r, 1100))
      logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
    }
    setLog((prev) => [...prev, <div key={prev.length} className="text-greenx">✅ Result: a single number - how many 404s were in the log.</div>])
    setRunning(false)
  }
  function reset() {
    setHot({ cmd: -1, arrow: -1 })
    setLog(['Ready. Hit ', <b key="b">Run pipeline</b>, ' to begin. ▶'])
  }

  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2">
        {COMMANDS.map((c, i) => (
          <Fragment key={i}>
            <div className={cn('rounded-md border border-line bg-surface2 px-3 py-2 text-center font-mono text-[13px] transition', hot.cmd === i && 'border-net bg-net/12 text-net')}>
              {c}
            </div>
            {i < COMMANDS.length - 1 && (
              <ArrowRight className={cn('h-5 w-5 text-muted transition', hot.arrow === i && 'text-net')} />
            )}
          </Fragment>
        ))}
      </div>
      <div ref={logRef} className="term mt-4 min-h-[90px] text-muted">
        {log}
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <button onClick={run} disabled={running} className="inline-flex items-center gap-1.5 rounded-lg bg-net px-4 py-2 font-display text-sm font-semibold text-white disabled:opacity-45">
          <Play className="h-3.5 w-3.5" /> Run pipeline
        </button>
        <button onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg border border-net px-4 py-2 font-display text-sm text-net">
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>
    </div>
  )
}

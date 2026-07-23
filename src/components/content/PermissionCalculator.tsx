import { Fragment, useState } from 'react'
import { cn } from '@/lib/utils'

const SETS = ['Owner', 'Group', 'Other'] as const
const BITS = [
  { letter: 'r', word: 'read', value: 4 },
  { letter: 'w', word: 'write', value: 2 },
  { letter: 'x', word: 'execute', value: 1 },
]

/** chmod calculator - toggle permissions per group and watch the octal number and ls -l string update live. */
export default function PermissionCalculator() {
  const [state, setState] = useState([[true, true, false], [true, false, false], [true, false, false]])

  function toggle(setIdx: number, bitIdx: number) {
    setState((prev) => prev.map((row, i) => (i === setIdx ? row.map((v, j) => (j === bitIdx ? !v : v)) : row)))
  }

  let octal = '', sym = ''
  state.forEach((row) => {
    let v = 0, s = ''
    row.forEach((on, i) => { if (on) { v += BITS[i].value; s += BITS[i].letter } else s += '-' })
    octal += v; sym += s
  })

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 text-center">
        <span />
        <span className="font-mono text-xs text-muted">Read</span>
        <span className="font-mono text-xs text-muted">Write</span>
        <span className="font-mono text-xs text-muted">Execute</span>
        {SETS.map((label, setIdx) => (
          <Fragment key={label}>
            <span className="text-left font-mono text-xs text-muted">{label}</span>
            {BITS.map((b, bitIdx) => (
              <button
                key={b.letter}
                onClick={() => toggle(setIdx, bitIdx)}
                aria-pressed={state[setIdx][bitIdx]}
                aria-label={`${state[setIdx][bitIdx] ? 'Remove' : 'Grant'} ${b.word} permission for ${label}`}
                className={cn(
                  'rounded-md border border-line py-1.5 font-mono text-sm transition',
                  state[setIdx][bitIdx] ? 'border-net bg-net/12 text-net' : 'bg-surface2 text-muted',
                )}
              >
                {b.letter}
              </button>
            ))}
          </Fragment>
        ))}
      </div>
      <div className="term mt-3.5">
        <div>Symbolic   <span className="text-greenx">-{sym}</span></div>
        <div>Octal      <span className="text-greenx">{octal}</span></div>
        <div>Command    <span className="text-muted">chmod {octal} file.sh</span></div>
      </div>
    </div>
  )
}

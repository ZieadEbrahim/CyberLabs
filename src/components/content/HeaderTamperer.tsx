import { useState } from 'react'
import { cn } from '@/lib/utils'

interface HeaderRow { key: string; value: string }

const HINTS = [
  '',
  'Still forbidden. What would the server actually need to see to believe you\'re "internal"?',
  'Servers sitting behind a proxy often trust a header to learn the original client IP - one that starts with "X-Forwarded"…',
  'Try adding: X-Forwarded-For : 127.0.0.1',
]

export default function HeaderTamperer() {
  const [rows, setRows] = useState<HeaderRow[]>([{ key: '', value: '' }])
  const [attempts, setAttempts] = useState(0)
  const [unlocked, setUnlocked] = useState(false)
  const [shake, setShake] = useState(false)
  const [copied, setCopied] = useState(false)

  function update(i: number, field: 'key' | 'value', value: string) {
    setRows((prev) => prev.map((r, j) => (i === j ? { ...r, [field]: value } : r)))
  }
  function remove(i: number) {
    setRows((prev) => { const next = prev.filter((_, j) => j !== i); return next.length ? next : [{ key: '', value: '' }] })
  }

  function retry() {
    if (unlocked) return
    const bypass = rows.some((h) => h.key.trim().toLowerCase() === 'x-forwarded-for' && h.value.trim() === '127.0.0.1')
    if (bypass) {
      setUnlocked(true)
    } else {
      setAttempts((a) => a + 1)
      setShake(true)
      setTimeout(() => setShake(false), 400)
    }
  }
  function copyFlag() {
    navigator.clipboard?.writeText('FLAG{trust_no_header}')
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  return (
    <div className="mt-4">
      <div className={cn('rounded-md border p-4.5 text-center transition', unlocked ? 'border-greenx' : 'border-line', shake && 'animate-[shake_.4s]')}>
        <div className="text-4xl">{unlocked ? '🔓' : '🔒'}</div>
        <span className={cn('mt-2.5 inline-block rounded-full border px-3 py-1 font-mono text-xs', unlocked ? 'border-greenx bg-greenx/12 text-greenx' : 'border-redx bg-redx/12 text-redx')}>
          {unlocked ? '200 OK' : '403 Forbidden'}
        </span>
        <p className="mt-2.5 text-sm text-muted">GET /admin/dashboard - {unlocked ? 'Welcome back, admin - the server just took your word for it.' : 'Access denied. This endpoint only trusts internal traffic.'}</p>
      </div>

      <div className="mt-3.5 rounded-md border border-line bg-surface2 p-4.5">
        <b className="font-display text-net">Your Headers</b>
        <div className="mt-2.5 flex flex-col gap-2">
          {rows.map((r, i) => (
            <div key={i} className="flex gap-2">
              <input value={r.key} onChange={(e) => update(i, 'key', e.target.value)} placeholder="Header-Name" className="w-2/5 rounded-lg border border-line bg-well px-2.5 py-1.5 font-mono text-xs text-ink" />
              <input value={r.value} onChange={(e) => update(i, 'value', e.target.value)} placeholder="value" className="flex-1 rounded-lg border border-line bg-well px-2.5 py-1.5 font-mono text-xs text-ink" />
              <button onClick={() => remove(i)} title="Remove header" aria-label="Remove header" className="rounded-lg border border-line px-2.5 text-muted hover:border-redx hover:text-redx">×</button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <button onClick={() => setRows([...rows, { key: '', value: '' }])} className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-muted hover:border-net hover:text-net">+ Add header</button>
          <button onClick={retry} disabled={unlocked} className="rounded-lg bg-net px-3.5 py-1.5 font-display text-xs font-semibold text-white disabled:opacity-45">🔓 Retry Request</button>
        </div>
        {!unlocked && attempts > 0 && <div className="mt-2.5 font-mono text-xs text-amberx">{HINTS[Math.min(attempts, HINTS.length - 1)]}</div>}
      </div>

      {unlocked && (
        <div className="mt-3.5 rounded-md border border-greenx bg-greenx/6 p-4.5">
          <b className="font-display text-greenx">✅ Access granted</b>
          <p className="mt-2 text-sm text-muted">The server trusted <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">X-Forwarded-For</code> blindly - that's the whole bug. A real reverse proxy sets that header itself and strips any client-supplied copy; this one didn't.</p>
          <div className="term mt-3">FLAG{'{trust_no_header}'}</div>
          <button onClick={copyFlag} className="mt-3 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-muted hover:border-net hover:text-net">{copied ? '✓ Copied' : '📋 Copy flag'}</button>
        </div>
      )}
    </div>
  )
}

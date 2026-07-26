import { useEffect, useRef, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { apiPost } from '@/lib/api'
import Button from '@/components/ui/Button'
import { Play, Square, RefreshCw, Radar } from 'lucide-react'

type Status = 'idle' | 'connecting' | 'connected' | 'error'

/** Session 4's recon lab terminal - same manual Start/Stop UX as Session 2's
 *  SandboxTerminal, but this attacker container is network-capable and can
 *  actually reach the shared target box at a real, fixed IP on an isolated
 *  Docker network (no internet, no host access) - not a simulation. */
export default function ReconSandboxTerminal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [targetIp, setTargetIp] = useState('')

  const wsRef = useRef<WebSocket | null>(null)
  const termRef = useRef<Terminal | null>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const stoppingRef = useRef(false)

  function teardown() {
    resizeObserverRef.current?.disconnect()
    resizeObserverRef.current = null
    wsRef.current?.close()
    wsRef.current = null
    termRef.current?.dispose()
    termRef.current = null
  }

  async function start() {
    setStatus('connecting')
    setError('')
    try {
      const res = await apiPost<{ ok: true; targetIp: string }>('/recon-sandbox/start')
      setTargetIp(res.targetIp)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Could not start the recon box.')
      return
    }
    if (!containerRef.current) return

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      fontFamily: '"JetBrains Mono", ui-monospace, monospace',
      theme: { background: '#0A0A0D' },
    })
    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    term.open(containerRef.current)
    fitAddon.fit()
    term.focus()
    termRef.current = term

    const resizeObserver = new ResizeObserver(() => fitAddon.fit())
    resizeObserver.observe(containerRef.current)
    resizeObserverRef.current = resizeObserver

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${window.location.host}/api/recon-sandbox/ws`)
    ws.binaryType = 'arraybuffer'
    wsRef.current = ws

    ws.onopen = () => setStatus('connected')
    ws.onmessage = (event) => {
      if (typeof event.data === 'string') {
        term.write(event.data)
      } else {
        term.write(new Uint8Array(event.data as ArrayBuffer))
      }
    }
    ws.onerror = () => {
      if (!stoppingRef.current) {
        setStatus('error')
        setError('Lost connection to the recon box.')
      }
    }
    ws.onclose = (event) => {
      if (!stoppingRef.current && event.code >= 4000) {
        setStatus('error')
        setError(event.reason || 'The recon session ended.')
      }
    }
    term.onData((data) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(data)
    })
  }

  async function stop() {
    stoppingRef.current = true
    teardown()
    setStatus('idle')
    try {
      await apiPost('/recon-sandbox/stop')
    } catch {
      // best-effort
    }
    stoppingRef.current = false
  }

  useEffect(() => {
    return () => {
      teardown()
      if (status === 'connected' || status === 'connecting') {
        apiPost('/recon-sandbox/stop').catch(() => {})
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isActive = status === 'connecting' || status === 'connected'

  return (
    <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
      <h3 className="flex items-center gap-3 font-display text-xl">
        <Radar aria-hidden="true" className="h-5.5 w-5.5 text-net" /> Try It Yourself - Real Recon Target
      </h3>
      <p className="mt-2 max-w-[760px] text-[15px] text-muted">
        A real, network-capable Linux shell - not a simulation. It's attached to an isolated Docker network with exactly
        one thing reachable on it: a shared practice target running real (fake-content) FTP, SSH, HTTP, and SMB services.
        No internet access either direction, and it shuts down completely when you stop it or after a few minutes idle.
      </p>

      {targetIp && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-lg border border-net/30 bg-net/8 px-4 py-2.5">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">Target IP</span>
          <code className="rounded bg-surface px-2 py-0.5 font-mono text-sm font-semibold text-net">{targetIp}</code>
        </div>
      )}

      {!isActive && (
        <Button type="button" onClick={start} size="md" className="mt-4">
          <Play aria-hidden="true" className="h-4 w-4" /> Start Machine
        </Button>
      )}

      {status === 'error' && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-redx/40 bg-redx/8 px-3.5 py-2.5">
          <span className="text-sm text-redx">{error}</span>
          <button
            type="button"
            onClick={start}
            className="inline-flex flex-none items-center gap-1.5 rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted transition hover:border-net hover:text-net"
          >
            <RefreshCw aria-hidden="true" className="h-3 w-3" /> Retry
          </button>
        </div>
      )}

      {isActive && (
        <div className="mt-4 overflow-hidden rounded-lg border border-line">
          <div className="flex items-center justify-between border-b border-line bg-[#111116] px-3 py-1.5">
            <span className="font-mono text-[11px] text-muted">student@attacker</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-muted">
                <span className={'h-1.5 w-1.5 rounded-full ' + (status === 'connected' ? 'bg-greenx' : 'bg-amberx')} />
                {status === 'connected' ? 'connected' : 'starting…'}
              </span>
              <button
                type="button"
                onClick={stop}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted transition hover:border-redx hover:text-redx"
              >
                <Square aria-hidden="true" className="h-2.5 w-2.5" /> Stop Machine
              </button>
            </div>
          </div>
          <div ref={containerRef} className="h-[360px] bg-[#0A0A0D] p-2" />
        </div>
      )}
    </div>
  )
}

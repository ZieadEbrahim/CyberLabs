import { useEffect, useRef, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { apiPost } from '@/lib/api'
import { Play, Square, RefreshCw, TerminalSquare } from 'lucide-react'

type Status = 'idle' | 'connecting' | 'connected' | 'error'

/** A real, isolated Linux shell running in its own Docker container on the
 *  server (sandbox/Dockerfile) - not a simulation. No network access, capped
 *  memory/CPU, and destroyed after a period of inactivity, so anything a
 *  student does here is fully contained and disposable.
 *
 *  Students explicitly start/stop it (TryHackMe-style "Start Machine")
 *  rather than it connecting the moment the page loads - nobody gets a
 *  container spun up just for visiting the labs page. */
export default function SandboxTerminal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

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
      await apiPost('/sandbox/start')
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Could not start the sandbox.')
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
    const ws = new WebSocket(`${protocol}//${window.location.host}/api/sandbox/ws`)
    // Binary frames arrive as a Blob by default in browsers, not a string or
    // ArrayBuffer - forcing arraybuffer here is what actually makes output
    // render at all, since xterm.js needs real bytes, not a Blob handle.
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
        setError('Lost connection to the sandbox.')
      }
    }
    ws.onclose = (event) => {
      if (!stoppingRef.current && event.code >= 4000) {
        setStatus('error')
        setError(event.reason || 'The sandbox session ended.')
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
      await apiPost('/sandbox/stop')
    } catch {
      // best-effort
    }
    stoppingRef.current = false
  }

  // Only a safety net for unmount (navigating away mid-session) - starting
  // is always an explicit click, never automatic.
  useEffect(() => {
    return () => {
      teardown()
      if (status === 'connected' || status === 'connecting') {
        apiPost('/sandbox/stop').catch(() => {})
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isActive = status === 'connecting' || status === 'connected'

  return (
    <div className="rounded-md border border-line bg-surface2 p-5.5">
      <h3 className="flex items-center gap-2.5 font-display text-lg">
        <TerminalSquare aria-hidden="true" className="h-5 w-5 text-net" /> Try It Yourself - Isolated Terminal
      </h3>
      <p className="mt-1.5 max-w-[720px] text-sm text-muted">
        A real, isolated Linux shell - not a simulation. It runs commands for real, has no access to any network, and shuts
        down completely when you stop it or after a few minutes idle. Try the commands from this session directly.
      </p>

      {!isActive && (
        <button
          type="button"
          onClick={start}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-net px-4 py-2.5 font-display text-sm font-bold text-[#05130E] transition hover:bg-net/90"
        >
          <Play aria-hidden="true" className="h-4 w-4" /> Start Machine
        </button>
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
            <span className="font-mono text-[11px] text-muted">student@sandbox</span>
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

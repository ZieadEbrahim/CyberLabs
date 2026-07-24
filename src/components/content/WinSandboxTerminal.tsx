import { useRef, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { apiPost } from '@/lib/api'
import Button from '@/components/ui/Button'
import { Play, Square, RefreshCw, TerminalSquare } from 'lucide-react'

type Status = 'idle' | 'connecting' | 'connected' | 'error'

function normalizeNewlines(text: string): string {
  return text.replace(/\r?\n/g, '\r\n')
}

/** A scripted Windows command shell - NOT a real machine. Docker can't run
 *  Windows containers on this (Linux) host, unlike Session 2's real Debian
 *  container, so this is a server-side virtual filesystem/registry/service
 *  list (server/src/winSandbox) with a command interpreter closely matching
 *  real cmd.exe syntax - every command runs for real against that state, and
 *  task checks (SandboxTask) verify it for real, same as Session 2. It just
 *  isn't an actual OS underneath.
 *
 *  Line-buffered rather than a raw PTY stream: there's no real process to
 *  attach to, so each Enter sends one full command over a normal request and
 *  prints back whatever the interpreter returns - same manual Start/Stop
 *  contract as the Linux terminal either way. */
export default function WinSandboxTerminal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  const termRef = useRef<Terminal | null>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const lineRef = useRef('')
  const promptRef = useRef('C:\\Users\\student>')

  function teardown() {
    resizeObserverRef.current?.disconnect()
    resizeObserverRef.current = null
    termRef.current?.dispose()
    termRef.current = null
    lineRef.current = ''
  }

  async function runLine(term: Terminal, line: string) {
    try {
      const res = await apiPost<{ prompt: string; output: string }>('/win-sandbox/exec', { command: line })
      promptRef.current = res.prompt
      if (res.output) term.write(normalizeNewlines(res.output) + '\r\n')
      term.write(res.prompt + ' ')
    } catch (err) {
      term.write((err instanceof Error ? err.message : 'Something went wrong.') + '\r\n')
      term.write(promptRef.current + ' ')
    }
  }

  async function start() {
    setStatus('connecting')
    setError('')
    let banner: string
    let prompt: string
    try {
      const res = await apiPost<{ ok: true; banner: string; prompt: string }>('/win-sandbox/start')
      banner = res.banner
      prompt = res.prompt
      promptRef.current = prompt
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Could not start the practice shell.')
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

    term.write(normalizeNewlines(banner))
    term.write(prompt + ' ')
    setStatus('connected')

    term.onData((data) => {
      if (data === '\r') {
        const line = lineRef.current
        lineRef.current = ''
        term.write('\r\n')
        void runLine(term, line)
        return
      }
      if (data === '\x7f') {
        if (lineRef.current.length > 0) {
          lineRef.current = lineRef.current.slice(0, -1)
          term.write('\b \b')
        }
        return
      }
      // Printable characters only - ignore escape sequences (arrow keys, etc.)
      if (data >= ' ' && data <= '~') {
        lineRef.current += data
        term.write(data)
      }
    })
  }

  async function stop() {
    teardown()
    setStatus('idle')
    try {
      await apiPost('/win-sandbox/stop')
    } catch {
      // best-effort
    }
  }

  const isActive = status === 'connecting' || status === 'connected'

  return (
    <div className="rounded-xl border border-line bg-surface2 p-6.5 shadow-sm">
      <h3 className="flex items-center gap-3 font-display text-xl">
        <TerminalSquare aria-hidden="true" className="h-5.5 w-5.5 text-net" /> Try It Yourself - Simulated CMD
      </h3>
      <p className="mt-2 max-w-[760px] text-[15px] text-muted">
        A scripted Windows command shell, not a real machine - Docker can't run Windows containers on this host the way
        Session 2's Linux terminal does. Every command below behaves like the real thing against its own virtual
        filesystem, registry, and services, and the tasks underneath are graded for real against that state.
      </p>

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
            <span className="font-mono text-[11px] text-muted">student@sandbox - simulated</span>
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

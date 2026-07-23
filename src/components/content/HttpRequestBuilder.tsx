import { useState } from 'react'
import { cn } from '@/lib/utils'

interface HeaderRow { key: string; value: string }
interface ReqState { method: string; url: string; headers: HeaderRow[]; body: string }
interface ResBody { status: number; statusText: string; body: unknown; why: string }
interface HistoryItem extends ReqState { resultStatus: number }

function hasHeader(req: ReqState, name: string) {
  return req.headers.some((h) => h.key.trim().toLowerCase() === name.toLowerCase() && h.value.trim())
}
function safeParseJSON(s: string): Record<string, unknown> | null {
  try { return JSON.parse(s) } catch { return null }
}
function statusClass(code: number) {
  if (code >= 200 && code < 300) return 'border-greenx text-greenx bg-greenx/12'
  if (code >= 300 && code < 400) return 'border-bluex text-bluex bg-bluex/12'
  if (code >= 400 && code < 500) return 'border-redx text-redx bg-redx/12'
  return 'border-amberx text-amberx bg-amberx/12'
}

/** Mock scenarios - ported 1:1 from the static site's SCENARIOS array. */
function respond(req: ReqState): ResBody {
  if (req.method === 'GET' && req.url === '/api/user/profile') {
    return hasHeader(req, 'Authorization')
      ? { status: 200, statusText: 'OK', body: { id: 42, username: 'neo_1999', role: 'user' }, why: 'An Authorization header was present, so the server let the request through.' }
      : { status: 401, statusText: 'Unauthorized', body: { error: 'Missing Authorization header' }, why: 'No Authorization header - the server has no way to know who you are, so it refuses.' }
  }
  if (req.method === 'POST' && req.url === '/api/login') {
    const b = safeParseJSON(req.body)
    if (req.body.trim() && b === null) return { status: 400, statusText: 'Bad Request', body: { error: 'Malformed JSON body' }, why: "That body isn't valid JSON - check for a missing quote, comma, or brace." }
    return b && b.password === 'admin123'
      ? { status: 200, statusText: 'OK', body: { token: 'ey.mock.jwt.token' }, why: 'The password in the body matched, so the server issued a token.' }
      : { status: 403, statusText: 'Forbidden', body: { error: 'Invalid credentials' }, why: 'The body didn\'t contain the right password - try {"password":"admin123"}.' }
  }
  if (req.method === 'GET' && req.url === '/api/public/ping') {
    return { status: 200, statusText: 'OK', body: { pong: true }, why: "This endpoint doesn't check anything - it's public by design." }
  }
  if (req.url === '/api/user/profile' && req.method !== 'GET') {
    return { status: 405, statusText: 'Method Not Allowed', body: { error: req.method + ' not allowed on this endpoint - try GET' }, why: "This endpoint only reads data, so it only understands GET - that's GET vs POST in practice." }
  }
  return { status: 404, statusText: 'Not Found', body: { error: 'No handler for ' + req.method + ' ' + req.url }, why: "That route doesn't exist in this mock API - check the URL and method." }
}

function HeaderEditor({ rows, onChange }: { rows: HeaderRow[]; onChange: (rows: HeaderRow[]) => void }) {
  function update(i: number, field: 'key' | 'value', value: string) {
    onChange(rows.map((r, j) => (i === j ? { ...r, [field]: value } : r)))
  }
  function remove(i: number) {
    const next = rows.filter((_, j) => j !== i)
    onChange(next.length ? next : [{ key: '', value: '' }])
  }
  return (
    <div className="mt-2.5 flex flex-col gap-2">
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <input value={r.key} onChange={(e) => update(i, 'key', e.target.value)} placeholder="Header-Name" className="w-2/5 rounded-lg border border-line bg-well px-2.5 py-1.5 font-mono text-xs text-ink" />
          <input value={r.value} onChange={(e) => update(i, 'value', e.target.value)} placeholder="value" className="flex-1 rounded-lg border border-line bg-well px-2.5 py-1.5 font-mono text-xs text-ink" />
          <button onClick={() => remove(i)} title="Remove header" aria-label="Remove header" className="rounded-lg border border-line px-2.5 text-muted hover:border-redx hover:text-redx">×</button>
        </div>
      ))}
    </div>
  )
}

export default function HttpRequestBuilder() {
  const [method, setMethod] = useState('GET')
  const [url, setUrl] = useState('/api/user/profile')
  const [headers, setHeaders] = useState<HeaderRow[]>([{ key: 'Content-Type', value: 'application/json' }])
  const [body, setBody] = useState('{}')
  const [sending, setSending] = useState(false)
  const [res, setRes] = useState<ResBody | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])

  const req: ReqState = { method, url: url.trim() || '/', headers: headers.filter((h) => h.key.trim()), body }

  let hint = 'ℹ Fill in the request, then hit Send to see how the mock server responds.'
  let warn = false
  if (method === 'GET' && body.trim() && body.trim() !== '{}') {
    hint = "⚠ GET requests aren't supposed to carry a body - most real servers silently ignore it."; warn = true
  } else if (url === '/api/user/profile' && method === 'GET' && !hasHeader(req, 'Authorization')) {
    hint = 'ℹ This endpoint checks for an Authorization header before it hands back any data.'
  } else if (url === '/api/login' && method !== 'POST') {
    hint = "ℹ Login endpoints almost always expect POST - credentials shouldn't travel in a URL."
  }

  async function send() {
    if (sending) return
    setSending(true); setRes(null)
    await new Promise((r) => setTimeout(r, 450 + Math.random() * 350))
    const result = respond(req)
    setRes(result)
    setHistory((prev) => [{ ...req, resultStatus: result.status }, ...prev].slice(0, 6))
    setSending(false)
  }
  function restore(h: HistoryItem) {
    setMethod(h.method); setUrl(h.url); setHeaders(h.headers.length ? h.headers : [{ key: '', value: '' }]); setBody(h.body)
  }

  return (
    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-md border border-line bg-surface2 p-4.5">
        <b className="font-display text-net">Request</b>
        <div className="mt-3">
          <label className="block font-mono text-xs text-muted">Method</label>
          <select value={method} onChange={(e) => { setMethod(e.target.value) }} className="mt-1 w-full rounded-lg border border-line bg-well px-2.5 py-2 font-mono text-sm text-ink">
            <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option>
          </select>
        </div>
        <div className="mt-3">
          <label className="block font-mono text-xs text-muted">URL</label>
          <input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-well px-2.5 py-2 font-mono text-sm text-ink" />
        </div>
        <div className="mt-3">
          <label className="block font-mono text-xs text-muted">Headers</label>
          <HeaderEditor rows={headers} onChange={setHeaders} />
          <button onClick={() => setHeaders([...headers, { key: '', value: '' }])} className="mt-2 rounded-lg border border-line px-2.5 py-1 font-mono text-xs text-muted hover:border-net hover:text-net">+ Add header</button>
        </div>
        {method !== 'GET' && (
          <div className="mt-3">
            <label className="block font-mono text-xs text-muted">Body (JSON)</label>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} spellCheck={false} rows={4} className="mt-1 w-full rounded-lg border border-line bg-well px-2.5 py-2 font-mono text-sm text-ink" />
          </div>
        )}
        <button onClick={send} disabled={sending} className="mt-4 rounded-lg bg-net px-4 py-2 font-display text-sm font-semibold text-white disabled:opacity-45">▶ Send Request</button>
        <div className={cn('mt-2.5 font-mono text-xs', warn ? 'text-amberx' : 'text-muted')}>{hint}</div>
      </div>

      <div className="rounded-md border border-line bg-surface2 p-4.5">
        <b className="font-display text-net">Response</b>
        <div className="mt-3">
          <span className={cn('rounded-full border px-3 py-1 font-mono text-xs', res ? statusClass(res.status) : 'border-line text-muted')}>
            {sending ? 'sending…' : res ? `${res.status} ${res.statusText}` : '- waiting -'}
          </span>
        </div>
        <div className="term mt-3 min-h-[80px]">
          {res ? <pre className="whitespace-pre-wrap">{JSON.stringify(res.body, null, 2)}</pre> : <>Hit <b>Send Request</b> to see what the (mock) server says.</>}
        </div>
        {res && <div className="mt-2.5 font-mono text-xs text-muted">ℹ {res.why}</div>}
        {history.length > 0 && (
          <div className="mt-4 border-t border-line pt-3">
            <div className="font-mono text-xs text-muted">Recent requests</div>
            <div className="mt-2 space-y-1.5">
              {history.map((h, i) => (
                <button key={i} onClick={() => restore(h)} className="flex w-full items-center justify-between rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-ink hover:border-net">
                  <span>{h.method} {h.url}</span><span>{h.resultStatus}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

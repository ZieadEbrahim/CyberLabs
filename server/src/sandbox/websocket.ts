import type { IncomingMessage, Server } from 'node:http'
import { parseCookie } from 'cookie'
import jwt from 'jsonwebtoken'
import { WebSocketServer, type WebSocket, type RawData } from 'ws'
import { pool } from '../db.ts'
import { getOrCreateSession, touchSession } from './manager.ts'

const SANDBOX_WS_PATH = '/api/sandbox/ws'

async function authenticate(req: IncomingMessage): Promise<string | null> {
  const token = parseCookie(req.headers.cookie ?? '').session
  if (!token) return null
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { sub: string }
    const [rows] = await pool.query('SELECT id FROM users WHERE id = :id', { id: payload.sub })
    const user = (rows as Array<{ id: string }>)[0]
    return user?.id ?? null
  } catch {
    return null
  }
}

/** Attaches a WebSocket server to the same HTTP server Express listens on -
 *  `server.on('upgrade', ...)` only fires for requests neither Express nor
 *  any other upgrade handler already consumed, so this composes safely. */
export function attachSandboxWebSocket(server: Server) {
  const wss = new WebSocketServer({ noServer: true })

  server.on('upgrade', (req, socket, head) => {
    if (!req.url || new URL(req.url, 'http://localhost').pathname !== SANDBOX_WS_PATH) return
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req))
  })

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    // The WS handshake itself completes synchronously in handleUpgrade,
    // before this handler even starts - the client can (and, typing fast
    // enough, will) send its first keystrokes before the auth/container/
    // attach work below finishes. Registering this listener immediately and
    // buffering until the real stream exists avoids silently losing that
    // input rather than dropping it because nothing was listening yet.
    let pty: NodeJS.ReadWriteStream | null = null
    let activeUserId: string | null = null
    const pending: RawData[] = []
    ws.on('message', (data) => {
      if (pty) {
        if (activeUserId) touchSession(activeUserId)
        pty.write(data as Buffer)
      } else {
        pending.push(data)
      }
    })

    void (async () => {
      const userId = await authenticate(req)
      if (!userId) {
        ws.close(4001, 'Unauthorized')
        return
      }

      const result = await getOrCreateSession(userId)
      if ('error' in result) {
        ws.close(4002, result.error)
        return
      }

      let stream: NodeJS.ReadWriteStream
      try {
        stream = (await result.container.attach({
          stream: true,
          stdin: true,
          stdout: true,
          stderr: true,
          hijack: true,
        })) as unknown as NodeJS.ReadWriteStream
      } catch (err) {
        console.error('[sandbox] attach failed:', err)
        ws.close(4003, 'Could not attach to sandbox')
        return
      }

      if (ws.readyState !== ws.OPEN) {
        // Closed while we were still setting up - nothing left to attach to.
        stream.end()
        return
      }

      // Tty:true containers give attach() a single raw byte stream (no
      // stdout/stderr multiplexing header to strip) - straight passthrough
      // both ways is correct here.
      stream.on('data', (chunk: Buffer) => {
        if (ws.readyState === ws.OPEN) ws.send(chunk)
      })
      stream.on('error', () => ws.close())
      stream.on('end', () => ws.close())
      ws.on('close', () => stream.end())

      touchSession(userId)
      activeUserId = userId
      pty = stream
      // Flush anything the client sent while we were still setting up - the
      // 'message' handler registered at the top keeps working correctly
      // after this too, since it checks `pty` fresh on every call.
      for (const data of pending.splice(0)) {
        stream.write(data as Buffer)
      }
    })()
  })
}

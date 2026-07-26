import type { IncomingMessage, Server } from 'node:http'
import { parseCookie } from 'cookie'
import jwt from 'jsonwebtoken'
import { WebSocketServer, type WebSocket, type RawData } from 'ws'
import { pool } from '../db.ts'
import { getOrCreateSession, touchSession } from './manager.ts'

const RECON_SANDBOX_WS_PATH = '/api/recon-sandbox/ws'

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

/** Identical shape to server/src/sandbox/websocket.ts, just pointed at the
 *  recon lab's attacker containers instead of Session 2's sandbox. */
export function attachReconSandboxWebSocket(server: Server) {
  const wss = new WebSocketServer({ noServer: true })

  server.on('upgrade', (req, socket, head) => {
    if (!req.url || new URL(req.url, 'http://localhost').pathname !== RECON_SANDBOX_WS_PATH) return
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req))
  })

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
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
        console.error('[recon-sandbox] attach failed:', err)
        ws.close(4003, 'Could not attach to the recon box')
        return
      }

      if (ws.readyState !== ws.OPEN) {
        stream.end()
        return
      }

      stream.on('data', (chunk: Buffer) => {
        if (ws.readyState === ws.OPEN) ws.send(chunk)
      })
      stream.on('error', () => ws.close())
      stream.on('end', () => ws.close())
      ws.on('close', () => stream.end())

      touchSession(userId)
      activeUserId = userId
      pty = stream
      for (const data of pending.splice(0)) {
        stream.write(data as Buffer)
      }
    })()
  })
}

import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import { authRouter } from './routes/auth.ts'
import { sessionsRouter } from './routes/sessions.ts'
import { progressRouter } from './routes/progress.ts'
import { adminRouter } from './routes/admin.ts'
import { groupsRouter } from './routes/groups.ts'
import { leaderboardRouter } from './routes/leaderboard.ts'
import { accountsRouter } from './routes/accounts.ts'
import { groupsListRouter } from './routes/groupsList.ts'
import { notesRouter } from './routes/notes.ts'
import { announcementsRouter } from './routes/announcements.ts'
import { groupResourcesRouter } from './routes/groupResources.ts'
import { sandboxRouter } from './routes/sandbox.ts'
import { attachSandboxWebSocket } from './sandbox/websocket.ts'
import { reapOrphanedContainers } from './sandbox/manager.ts'
import { winSandboxRouter } from './routes/winSandbox.ts'
import { reconSandboxRouter } from './routes/reconSandbox.ts'
import { attachReconSandboxWebSocket } from './reconSandbox/websocket.ts'
import { ensureReconInfra } from './reconSandbox/manager.ts'

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set — check server/.env')
}

// Logged (not silently swallowed) so an error thrown outside the request
// cycle - e.g. in a bare promise - leaves a trace before systemd restarts
// the process, instead of vanishing with no diagnostic at all.
process.on('uncaughtException', (err) => console.error('[server] uncaughtException:', err))
process.on('unhandledRejection', (err) => console.error('[server] unhandledRejection:', err))

const app = express()

// CSP is left to nginx (which fronts every response, including static
// assets helmet never sees) - here we only want the headers that matter for
// the JSON API itself: no MIME-sniffing, no framing, default helmet baseline.
app.use(helmet({ contentSecurityPolicy: false }))

// nginx reverse-proxies from 127.0.0.1 and sets X-Forwarded-For - trusting
// only the loopback hop means rate limiting/req.ip see the real client IP
// instead of treating every request as coming from the proxy itself.
app.set('trust proxy', 'loopback')

app.use(
  cors({
    origin: process.env.APP_URL,
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRouter)
app.use('/api/sessions', sessionsRouter)
app.use('/api/leaderboard', leaderboardRouter)
app.use('/api/groups', groupsListRouter)
app.use('/api/notes', notesRouter)
app.use('/api/announcements', announcementsRouter)
app.use('/api/group-resources', groupResourcesRouter)
app.use('/api/sandbox', sandboxRouter)
app.use('/api/win-sandbox', winSandboxRouter)
app.use('/api/recon-sandbox', reconSandboxRouter)
app.use('/api', progressRouter)
// Mounted before the more general '/api/admin' prefix — Express matches
// route registration order, and these are more specific.
app.use('/api/admin/groups', groupsRouter)
app.use('/api/admin/accounts', accountsRouter)
app.use('/api/admin', adminRouter)

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const port = Number(process.env.PORT ?? 4000)
const server = app.listen(port, () => {
  console.log(`[server] listening on http://localhost:${port}`)
})

attachSandboxWebSocket(server)
attachReconSandboxWebSocket(server)
reapOrphanedContainers().catch((err) => console.error('[sandbox] startup reap failed:', err))
ensureReconInfra().catch((err) => console.error('[recon-sandbox] startup init failed:', err))

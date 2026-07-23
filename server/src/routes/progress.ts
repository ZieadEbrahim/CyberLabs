import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'
import { blockIfHidden } from '../lib/checkSessionVisible.ts'
import { sessionIdForQuiz, sessionIdForFib } from '../lib/sessionDefs.ts'

export const progressRouter = Router()
progressRouter.use(requireAuth)

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

progressRouter.get('/progress/quiz', async (req: AuthedRequest, res) => {
  const [rows] = await pool.query('SELECT quiz_id, picks, correct FROM quiz_progress WHERE user_id = :id', {
    id: req.userId,
  })
  res.json(rows)
})

progressRouter.put('/progress/quiz/:quizId', async (req: AuthedRequest, res) => {
  const { picks, correct } = req.body ?? {}
  if (!isPlainRecord(picks ?? {}) || !isPlainRecord(correct ?? {})) {
    res.status(400).json({ error: 'Invalid body' })
    return
  }
  const sessionId = sessionIdForQuiz(String(req.params.quizId))
  if (sessionId && (await blockIfHidden(req, res, sessionId))) return
  await pool.query(
    `INSERT INTO quiz_progress (user_id, quiz_id, picks, correct)
     VALUES (:userId, :quizId, :picks, :correct)
     ON DUPLICATE KEY UPDATE picks = :picks, correct = :correct, updated_at = NOW()`,
    {
      userId: req.userId,
      quizId: req.params.quizId,
      picks: JSON.stringify(picks ?? {}),
      correct: JSON.stringify(correct ?? {}),
    },
  )
  res.json({ ok: true })
})

progressRouter.get('/progress/fib', async (req: AuthedRequest, res) => {
  const [rows] = await pool.query('SELECT fib_id, `values`, correct FROM fib_progress WHERE user_id = :id', {
    id: req.userId,
  })
  res.json(rows)
})

progressRouter.put('/progress/fib/:fibId', async (req: AuthedRequest, res) => {
  const { values, correct } = req.body ?? {}
  if (!isPlainRecord(values ?? {}) || !isPlainRecord(correct ?? {})) {
    res.status(400).json({ error: 'Invalid body' })
    return
  }
  const sessionId = sessionIdForFib(String(req.params.fibId))
  if (sessionId && (await blockIfHidden(req, res, sessionId))) return
  await pool.query(
    `INSERT INTO fib_progress (user_id, fib_id, \`values\`, correct)
     VALUES (:userId, :fibId, :values, :correct)
     ON DUPLICATE KEY UPDATE \`values\` = :values, correct = :correct, updated_at = NOW()`,
    {
      userId: req.userId,
      fibId: req.params.fibId,
      values: JSON.stringify(values ?? {}),
      correct: JSON.stringify(correct ?? {}),
    },
  )
  res.json({ ok: true })
})

progressRouter.get('/activity', async (req: AuthedRequest, res) => {
  const [rows] = await pool.query('SELECT activity_date FROM activity_log WHERE user_id = :id', {
    id: req.userId,
  })
  res.json((rows as Array<{ activity_date: string }>).map((r) => r.activity_date))
})

progressRouter.post('/activity', async (req: AuthedRequest, res) => {
  const { date } = req.body ?? {}
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ error: 'Invalid date' })
    return
  }
  await pool.query('INSERT IGNORE INTO activity_log (user_id, activity_date) VALUES (:id, :date)', {
    id: req.userId,
    date,
  })
  res.json({ ok: true })
})

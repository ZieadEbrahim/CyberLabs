import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAdmin, type AuthedRequest } from '../middleware/auth.ts'

export const adminRouter = Router()
adminRouter.use(requireAdmin)

// Regular admins only see students in groups they own; super_admin sees
// everyone. This subquery is reused across the three list endpoints below.
const OWN_GROUP_STUDENTS_SUBQUERY = `
  group_id IN (SELECT id FROM student_groups WHERE admin_id = :adminId)
`

adminRouter.get('/students', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query(
      "SELECT id, email, display_name, username, role, group_id, last_login, created_at FROM users WHERE role = 'student'",
    )
    res.json(rows)
    return
  }
  const [rows] = await pool.query(
    `SELECT id, email, display_name, username, role, group_id, last_login, created_at FROM users
     WHERE role = 'student' AND ${OWN_GROUP_STUDENTS_SUBQUERY}`,
    { adminId: req.userId },
  )
  res.json(rows)
})

adminRouter.get('/quiz-progress', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query('SELECT user_id, quiz_id, picks, correct FROM quiz_progress')
    res.json(rows)
    return
  }
  const [rows] = await pool.query(
    `SELECT user_id, quiz_id, picks, correct FROM quiz_progress
     WHERE user_id IN (SELECT id FROM users WHERE ${OWN_GROUP_STUDENTS_SUBQUERY})`,
    { adminId: req.userId },
  )
  res.json(rows)
})

adminRouter.get('/fib-progress', async (req: AuthedRequest, res) => {
  if (req.userRole === 'super_admin') {
    const [rows] = await pool.query('SELECT user_id, fib_id, `values`, correct FROM fib_progress')
    res.json(rows)
    return
  }
  const [rows] = await pool.query(
    `SELECT user_id, fib_id, \`values\`, correct FROM fib_progress
     WHERE user_id IN (SELECT id FROM users WHERE ${OWN_GROUP_STUDENTS_SUBQUERY})`,
    { adminId: req.userId },
  )
  res.json(rows)
})

adminRouter.delete('/students/:userId/progress', async (req: AuthedRequest, res) => {
  if (req.userRole !== 'super_admin') {
    const [rows] = await pool.query(`SELECT 1 FROM users WHERE id = :userId AND ${OWN_GROUP_STUDENTS_SUBQUERY}`, {
      userId: req.params.userId,
      adminId: req.userId,
    })
    if ((rows as unknown[]).length === 0) {
      res.status(403).json({ error: 'Forbidden' })
      return
    }
  }

  const { quizId, fibId } = req.query
  if (typeof quizId === 'string') {
    await pool.query('DELETE FROM quiz_progress WHERE user_id = :userId AND quiz_id = :quizId', {
      userId: req.params.userId,
      quizId,
    })
  }
  if (typeof fibId === 'string') {
    await pool.query('DELETE FROM fib_progress WHERE user_id = :userId AND fib_id = :fibId', {
      userId: req.params.userId,
      fibId,
    })
  }
  res.json({ ok: true })
})

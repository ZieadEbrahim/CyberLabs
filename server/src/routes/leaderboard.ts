import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'
import { scoreStudentPoints, TOTAL_QUESTIONS, type QuizRow, type FibRow, type TaskCompletionRow } from '../lib/sessionDefs.ts'

export const leaderboardRouter = Router()
leaderboardRouter.use(requireAuth)

// A student can only ever view "my group" or "everyone", never pick a
// specific OTHER group by id. A regular admin is scoped to their own
// group(s) only - both a specific groupId and the "all" default are
// restricted to groups they own. Only super_admin can see across the whole
// platform.
const OWN_GROUPS_SUBQUERY = `SELECT id FROM student_groups WHERE admin_id = :adminId`

leaderboardRouter.get('/', async (req: AuthedRequest, res) => {
  let where = '1 = 1'
  const params: Record<string, string> = {}

  const requestedGroupId = typeof req.query.groupId === 'string' ? req.query.groupId : null
  if (requestedGroupId && requestedGroupId !== 'all') {
    if (req.userRole === 'student') {
      const [ownRows] = await pool.query('SELECT group_id FROM users WHERE id = :id', { id: req.userId })
      const ownGroupId = (ownRows as Array<{ group_id: string | null }>)[0]?.group_id
      if (requestedGroupId !== ownGroupId) {
        res.status(403).json({ error: 'Forbidden' })
        return
      }
    } else if (req.userRole === 'admin') {
      const [ownedRows] = await pool.query(
        'SELECT 1 FROM student_groups WHERE id = :groupId AND admin_id = :adminId',
        { groupId: requestedGroupId, adminId: req.userId },
      )
      if ((ownedRows as unknown[]).length === 0) {
        res.status(403).json({ error: 'Forbidden' })
        return
      }
    }
    where = 'u.group_id = :groupId'
    params.groupId = requestedGroupId
  } else if (req.userRole === 'admin') {
    where = `u.group_id IN (${OWN_GROUPS_SUBQUERY})`
    params.adminId = req.userId!
  }

  const [studentRows] = await pool.query(
    `SELECT u.id, u.username, u.display_name FROM users u WHERE u.role = 'student' AND ${where}`,
    params,
  )
  const students = studentRows as Array<{ id: string; username: string | null; display_name: string | null }>
  if (students.length === 0) {
    res.json([])
    return
  }

  const [quizRows] = await pool.query(
    `SELECT qp.user_id, qp.quiz_id, qp.correct FROM quiz_progress qp
     JOIN users u ON u.id = qp.user_id WHERE u.role = 'student' AND ${where}`,
    params,
  )
  const [fibRows] = await pool.query(
    `SELECT fp.user_id, fp.fib_id, fp.correct FROM fib_progress fp
     JOIN users u ON u.id = fp.user_id WHERE u.role = 'student' AND ${where}`,
    params,
  )
  const [taskRows] = await pool.query(
    `SELECT tc.user_id, tc.task_id FROM sandbox_task_completions tc
     JOIN users u ON u.id = tc.user_id WHERE u.role = 'student' AND ${where}`,
    params,
  )

  const ranked = students
    .map((s) => ({
      id: s.id,
      label: s.display_name || s.username || 'Student',
      points: scoreStudentPoints(quizRows as QuizRow[], fibRows as FibRow[], s.id, taskRows as TaskCompletionRow[]),
      total: TOTAL_QUESTIONS,
    }))
    // None of the queries above have an ORDER BY, so MySQL doesn't guarantee
    // row order - without a full tiebreaker here, students with equal points
    // could render in a different relative order on every request.
    .sort((a, b) => b.points - a.points || a.label.localeCompare(b.label) || a.id.localeCompare(b.id))
    .map(({ id: _id, ...entry }, i) => ({ rank: i + 1, ...entry }))

  res.json(ranked)
})

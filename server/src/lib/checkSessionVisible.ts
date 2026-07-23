import { pool } from '../db.ts'
import type { AuthedRequest } from '../middleware/auth.ts'
import type { Response } from 'express'

/** Server-side enforcement of `sessions.visible` for progress-saving writes -
 *  admins/super_admins can always write (they're the ones previewing hidden
 *  content), everyone else is rejected once a session is hidden. Returns
 *  true and writes a 403 itself if the write should be blocked, so callers
 *  can just `if (await blockIfHidden(...)) return`. Unknown session ids
 *  (not present in the sessions table) are let through - the caller already
 *  validated the quiz/fib/task id maps to a known session before calling this. */
export async function blockIfHidden(req: AuthedRequest, res: Response, sessionId: string): Promise<boolean> {
  if (req.userRole === 'admin' || req.userRole === 'super_admin') return false
  const [rows] = await pool.query('SELECT visible FROM sessions WHERE id = :id', { id: sessionId })
  const row = (rows as Array<{ visible: number }>)[0]
  if (row && !row.visible) {
    res.status(403).json({ error: 'This session is currently unavailable.' })
    return true
  }
  return false
}

import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'
import { getOrCreateSession, stopSession, execInSandbox } from '../sandbox/manager.ts'
import { blockIfHidden } from '../lib/checkSessionVisible.ts'
import { sessionIdForTask } from '../lib/sessionDefs.ts'
import { sandboxStartLimiter, sandboxExecLimiter } from '../middleware/rateLimit.ts'

export const sandboxRouter = Router()
sandboxRouter.use(requireAuth)

// Separate from opening the WebSocket itself so the frontend gets a normal
// JSON error (e.g. "at capacity") instead of having to interpret a raw WS
// close code before a connection even exists.
sandboxRouter.post('/start', sandboxStartLimiter, async (req: AuthedRequest, res) => {
  const result = await getOrCreateSession(req.userId!)
  if ('error' in result) {
    res.status(503).json({ error: result.error })
    return
  }
  res.json({ ok: true })
})

sandboxRouter.post('/stop', sandboxStartLimiter, async (req: AuthedRequest, res) => {
  await stopSession(req.userId!)
  res.json({ ok: true })
})

// Practical tasks graded for real against the student's own running
// container (execInSandbox runs a one-off command inside it) - not a
// client-side answer check, so there's nothing to fake from the browser.
// Each one is worth 1 point, added to SESSION_DEFS in sessionDefs.ts. Framed
// as pentest/blue-team recon scenarios rather than plain command drills -
// seed files/binaries referenced here live in sandbox/Dockerfile.
interface TaskDef {
  title: string
  instructions: string
  /** A nudge toward the right tool/concept - never the literal command or answer value. */
  hint: string
  difficulty: 'easy' | 'medium'
  points: number
  /** Returns true if the student has actually completed the task. */
  verify: (userId: string) => Promise<boolean>
}

const TASKS: Record<string, TaskDef> = {
  's2-leaked-password': {
    title: 'Find the Leaked Password',
    difficulty: 'easy',
    instructions:
      'A config file at practice/configs/webapp.conf might contain hardcoded credentials - a classic recon finding on a real engagement. Find the line containing the password, and save it to a file called answers.txt in your home directory (~).',
    hint: 'A command that searches inside files for a keyword can save you from reading the whole file by hand.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/answers.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === 'db_password=SuperSecret123!'
    },
  },
  's2-harden-script': {
    title: 'Harden the Backup Script',
    difficulty: 'easy',
    instructions:
      'practice/scripts/backup.sh is world-writable - a real misconfiguration an auditor would flag, since anyone on the box could tamper with it. Lock it down so only its owner can read, write, or execute it - nothing for group or others.',
    hint: 'Permissions can be set with a 3-digit number: one digit each for owner, group, and others.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'stat -c %a ~/practice/scripts/backup.sh 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '700'
    },
  },
  's2-suid-hunt': {
    title: 'Hunt for SUID Binaries',
    difficulty: 'easy',
    instructions:
      'SUID binaries are a classic privilege-escalation target during a pentest - a vulnerable one can let an attacker run as its owner (often root). Locate every SUID binary on the system, and save the full list to a file called suid.txt in your home directory.',
    hint: 'find can filter by permission bits across the whole filesystem; the SUID bit is 4000.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/suid.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.includes('/usr/bin/sudo') && result.stdout.includes('/usr/bin/su')
    },
  },
  's2-privesc-flag': {
    title: 'Escalate & Capture the Flag',
    difficulty: 'medium',
    instructions:
      'You\'re on the box as a low-privileged user. There\'s a flag at /root/flag.txt that only root can read. Escalate your privileges to read it, and save the flag\'s exact contents to a file called flag.txt in your home directory.',
    hint: 'One short command lets you run a single command as another user, including root.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/flag.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === 'FLAG{privilege_escalation_confirmed}'
    },
  },
  's2-brute-force-ip': {
    title: 'Investigate the Break-In',
    difficulty: 'medium',
    instructions:
      'practice/logs/auth.log shows a brute-force attack in progress - repeated failed logins from the same IP address. Find the attacker\'s IP, and save just that IP (nothing else) to a file called attacker.txt in your home directory.',
    hint: 'Look for the same source appearing across several consecutive "Failed password" lines.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/attacker.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '45.33.12.9'
    },
  },
  's2-hidden-backdoor': {
    title: 'Find the Hidden Backdoor',
    difficulty: 'medium',
    instructions:
      'An attacker left something behind in /tmp, hidden from a plain ls. Find it, and save its full path to a file called found.txt in your home directory.',
    hint: 'Dotfiles don\'t show up in a plain directory listing - one common ls flag reveals them.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/found.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim().endsWith('.backdoor.sh')
    },
  },
  's2-pwd-location': {
    title: 'Confirm Your Location',
    difficulty: 'easy',
    instructions:
      'Before doing anything on an unfamiliar box, confirm exactly where you are. Print your current working directory, and save the output to a file called location.txt in your home directory.',
    hint: 'One short command prints the full path of the directory you\'re standing in.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/location.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '/home/student'
    },
  },
  's2-hidden-ls': {
    title: 'Spot the Hidden File',
    difficulty: 'easy',
    instructions:
      'Your home directory has a hidden file a plain listing won\'t show - attackers (and messy sysadmins) hide things this way constantly. Reveal it, and save the full listing to a file called listing.txt.',
    hint: 'A common flag on the directory-listing command also shows dotfiles.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/listing.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.includes('.secret_note')
    },
  },
  's2-cleanup-rm': {
    title: 'Clean Up After Yourself',
    difficulty: 'easy',
    instructions:
      'Leaving scratch files behind on a target is sloppy tradecraft. practice/tempdir is scratch space you no longer need - delete the whole directory, not just the file inside it.',
    hint: 'The plain remove command refuses to delete directories unless you tell it to recurse.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'test -d ~/practice/tempdir && echo EXISTS || echo GONE')
      if ('error' in result) return false
      return result.stdout.trim() === 'GONE'
    },
  },
  's2-grep-recursive': {
    title: 'Search Every File',
    difficulty: 'easy',
    instructions:
      'Somewhere under practice/, a file mentions the string "InternalPortal". Search every file recursively and print just the matching filename, then save that path to a file called found-file.txt.',
    hint: 'The text-search command has flags to recurse into subdirectories and print only filenames.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/found-file.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim().endsWith('webapp.conf')
    },
  },
  's2-copy-here': {
    title: 'Copy It Here',
    difficulty: 'easy',
    instructions:
      'Copy practice/configs/webapp.conf into your current directory (your home directory).',
    hint: 'The copy command\'s destination can be a directory - a single dot refers to "here".',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'test -f ~/webapp.conf && echo YES || echo NO')
      if ('error' in result) return false
      return result.stdout.trim() === 'YES'
    },
  },
  's2-or-operator': {
    title: 'Handle the Failure',
    difficulty: 'easy',
    instructions:
      'Run a command that\'s guaranteed to fail, chained so that a fallback runs only because the first one failed, writing "recovered" to a file called outcome.txt.',
    hint: 'One shell operator only runs its right-hand side when the left-hand command fails.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/outcome.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === 'recovered'
    },
  },
  's2-redirect-both': {
    title: 'Capture Everything',
    difficulty: 'medium',
    instructions:
      'List one file that exists (practice/configs/webapp.conf) and one that doesn\'t (practice/does-not-exist) in the same command, capturing both the normal output and the error message into a single file called redirect.txt.',
    hint: 'Redirecting stderr to "wherever stdout is going" needs a specific file-descriptor syntax, not just >.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/redirect.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.includes('webapp.conf') && /no such file/i.test(result.stdout)
    },
  },
  's2-pipe-count': {
    title: 'Count the Attack Attempts',
    difficulty: 'easy',
    instructions:
      'Count how many lines are in practice/logs/auth.log, and save the number to a file called linecount.txt.',
    hint: 'Pipe the file\'s contents into a command that counts lines.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/linecount.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '6'
    },
  },
  's2-path-tool': {
    title: 'Add a Custom Tool to Your PATH',
    difficulty: 'medium',
    instructions:
      'Create an executable script at ~/bin/mytool that prints exactly "custom tool works", then make sure running plain "mytool" (no path, no ./) works in any new shell - not just this one.',
    hint: 'PATH is a list of directories the shell searches for commands; the file that runs on every new interactive shell can extend it permanently.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'bash -lc mytool 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === 'custom tool works'
    },
  },
  's2-shadow-file': {
    title: 'Read the Shadow File',
    difficulty: 'medium',
    instructions:
      '/etc/passwd only stores a placeholder - the real password hashes live in /etc/shadow, root-only. Read it, find your own account\'s line, and save just that line to a file called shadow-line.txt.',
    hint: 'You\'ll need to escalate privileges to read a root-only file.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/shadow-line.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim().startsWith('student:')
    },
  },
  's2-passwd-uid': {
    title: 'Find Your UID',
    difficulty: 'easy',
    instructions:
      'In /etc/passwd, one of the colon-separated fields on your account\'s line is your UID. Find it, and save just the number to a file called uid.txt.',
    hint: 'Search for your line first, then split it on the colon delimiter to isolate one field.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/uid.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '1000'
    },
  },
  's2-su-dash': {
    title: 'Full Login as Root',
    difficulty: 'medium',
    instructions:
      'Fully log in as root - not just borrow root for one command - so you get root\'s own environment, not yours. Confirm both who you are and where root\'s home directory is, and save that to a file called results.txt.',
    hint: 'The switch-user command has a login-shell mode, usually written as a single dash.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/results.txt 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.includes('root') && result.stdout.includes('/root')
    },
  },
  's2-sudo-list': {
    title: 'Check Your Sudo Powers',
    difficulty: 'easy',
    instructions:
      'List everything you\'re allowed to run as root - a routine first check during privilege-escalation enumeration on a real engagement. Save the output to a file called sudo-check.txt.',
    hint: 'sudo has a flag that lists your permissions instead of running a command.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/sudo-check.txt 2>/dev/null')
      if ('error' in result) return false
      return /nopasswd/i.test(result.stdout)
    },
  },
  's2-etc-count': {
    title: 'Count the Configs',
    difficulty: 'easy',
    instructions:
      'System-wide configuration lives under /etc. Count how many files ending in .conf exist there, and save the number to a file called conf-count.txt.',
    hint: 'find can filter by filename pattern; pipe the result into a line-counting command.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'cat ~/conf-count.txt 2>/dev/null')
      if ('error' in result) return false
      const n = Number.parseInt(result.stdout.trim(), 10)
      return Number.isInteger(n) && n > 0
    },
  },
  's2-chmod-600': {
    title: 'Lock Down the Secrets',
    difficulty: 'easy',
    instructions:
      'practice/configs/webapp.conf has a plaintext password in it - it shouldn\'t be readable by anyone but you. Restrict it so only its owner can read or write it, nothing for anyone else.',
    hint: 'Permissions can be set with a 3-digit number: one digit each for owner, group, and others.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'stat -c %a ~/practice/configs/webapp.conf 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '600'
    },
  },
  's2-chmod-750': {
    title: 'Share With the Team',
    difficulty: 'medium',
    instructions:
      'practice/scripts/shared-tool.sh should be runnable by your team (group) but not by outsiders. Give the owner full control, let the group run it but not edit it, and give others nothing at all.',
    hint: 'Each permission digit is a sum: read=4, write=2, execute=1.',
    points: 1,
    verify: async (userId) => {
      const result = await execInSandbox(userId, 'stat -c %a ~/practice/scripts/shared-tool.sh 2>/dev/null')
      if ('error' in result) return false
      return result.stdout.trim() === '750'
    },
  },
}

sandboxRouter.get('/tasks/:taskId', async (req: AuthedRequest, res) => {
  const taskId = String(req.params.taskId)
  const task = TASKS[taskId]
  if (!task) {
    res.status(404).json({ error: 'Unknown task' })
    return
  }
  const [rows] = await pool.query(
    'SELECT 1 FROM sandbox_task_completions WHERE user_id = :userId AND task_id = :taskId',
    { userId: req.userId, taskId },
  )
  res.json({
    title: task.title,
    instructions: task.instructions,
    hint: task.hint,
    difficulty: task.difficulty,
    points: task.points,
    completed: (rows as unknown[]).length > 0,
  })
})

sandboxRouter.post('/tasks/:taskId/check', sandboxExecLimiter, async (req: AuthedRequest, res) => {
  const taskId = String(req.params.taskId)
  const task = TASKS[taskId]
  if (!task) {
    res.status(404).json({ error: 'Unknown task' })
    return
  }
  const sessionId = sessionIdForTask(taskId)
  if (sessionId && (await blockIfHidden(req, res, sessionId))) return
  const correct = await task.verify(req.userId!)
  if (correct) {
    await pool.query(
      'INSERT IGNORE INTO sandbox_task_completions (user_id, task_id) VALUES (:userId, :taskId)',
      { userId: req.userId, taskId },
    )
  }
  res.json({ correct })
})

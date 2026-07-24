import { Router } from 'express'
import { pool } from '../db.ts'
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts'
import { getOrCreateSession, stopSession, execLine, peekVm } from '../winSandbox/manager.ts'
import { promptFor, readFileAt, fileFlags, regValue, hasTask, MAX_COMMAND_LENGTH } from '../winSandbox/vm.ts'
import { blockIfHidden } from '../lib/checkSessionVisible.ts'
import { sessionIdForTask } from '../lib/sessionDefs.ts'
import { sandboxStartLimiter, sandboxExecLimiter } from '../middleware/rateLimit.ts'

export const winSandboxRouter = Router()
winSandboxRouter.use(requireAuth)

const BANNER = [
  'Microsoft Windows [Practice Build 10.0.19045] (simulated - not a real machine)',
  '(c) CyberLabs. All rights reserved.',
  '',
].join('\r\n')

winSandboxRouter.post('/start', sandboxStartLimiter, (req: AuthedRequest, res) => {
  const vm = getOrCreateSession(req.userId!)
  res.json({ ok: true, banner: BANNER, prompt: promptFor(vm) })
})

winSandboxRouter.post('/stop', sandboxStartLimiter, (req: AuthedRequest, res) => {
  stopSession(req.userId!)
  res.json({ ok: true })
})

winSandboxRouter.post('/exec', sandboxExecLimiter, (req: AuthedRequest, res) => {
  const { command } = req.body ?? {}
  if (typeof command !== 'string') {
    res.status(400).json({ error: 'Missing command' })
    return
  }
  if (command.length > MAX_COMMAND_LENGTH) {
    res.json({ prompt: peekVm(req.userId!) ? promptFor(peekVm(req.userId!)!) : '', output: 'The input line is too long.' })
    return
  }
  // Audit trail for a shell that's otherwise invisible to any host-level
  // logging (there's no real process to watch) - cheap to keep, useful if
  // abuse ever needs investigating after the fact.
  console.log(`[win-sandbox] ${req.userId} > ${command}`)
  const result = execLine(req.userId!, command)
  if ('error' in result) {
    res.status(409).json({ error: result.error })
    return
  }
  res.json(result)
})

interface TaskDef {
  title: string
  instructions: string
  hint: string
  difficulty: 'easy' | 'medium'
  points: number
  verify: (userId: string) => boolean
}

const HOME = 'C:\\Users\\student\\'

const TASKS: Record<string, TaskDef> = {
  's3-whoami-priv': {
    title: 'Confirm Your Privileges',
    difficulty: 'easy',
    instructions: `Check which privilege tokens your account has - one of them, if enabled, is a well-known path to SYSTEM. Save the output to a file called priv.txt in your home directory.`,
    hint: 'whoami has a flag specifically for privilege tokens.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'priv.txt') ?? ''
      return content.includes('SeImpersonatePrivilege') && content.includes('Enabled')
    },
  },
  's3-hidden-notes': {
    title: 'Find the Hidden File',
    difficulty: 'easy',
    instructions: 'Your home directory has a hidden file a plain dir won\'t show. Reveal it, read its contents, and save exactly what it says to a file called found.txt.',
    hint: 'One dir flag reveals hidden entries.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'found.txt') ?? ''
      return content.trim() === "reminder: rotate the shared deployment password after Friday's release"
    },
  },
  's3-leaked-ini': {
    title: 'Find the Leaked Credential',
    difficulty: 'easy',
    instructions: 'C:\\ProgramData\\configs\\deploy.ini has a hardcoded credential in it. Search inside it for "password" and save the matching line to a file called cred.txt in your home directory.',
    hint: 'findstr searches inside a file for a string - like grep, but Windows-flavored.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'cred.txt') ?? ''
      return content.includes('deploy_password=R3lease!2024')
    },
  },
  's3-attrib-lockdown': {
    title: 'Lock Down the Credential File',
    difficulty: 'easy',
    instructions: 'That same deploy.ini shouldn\'t be casually browsable. Set it Hidden and Read-only with attrib.',
    hint: 'Two attrib flags, both a plus sign.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const flags = fileFlags(vm, 'C:\\ProgramData\\configs\\deploy.ini')
      return !!flags && flags.hidden && flags.readonly
    },
  },
  's3-icacls-check': {
    title: 'Check a Folder\'s Permissions',
    difficulty: 'easy',
    instructions: 'C:\\ProgramData\\AutoUpdater looks like a normal app folder - but its ACL is worth checking before you trust it. Run icacls on it and save the output to a file called acl.txt.',
    hint: 'icacls <path> shows exactly who has what access.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'acl.txt') ?? ''
      return content.includes('Everyone') && content.includes('(F)')
    },
  },
  's3-service-enum': {
    title: 'Enumerate a Suspicious Service',
    difficulty: 'easy',
    instructions: 'WindowsAutoUpdateSvc is stopped but installed. Pull its full configuration - binary path and run-as account included - and save it to a file called svcinfo.txt.',
    hint: 'sc qc <name> shows the full config, not just the running state.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'svcinfo.txt') ?? ''
      return content.includes('LocalSystem') && content.toLowerCase().includes('autoupdater')
    },
  },
  's3-service-privesc': {
    title: 'Escalate via a Weak Service Binary',
    difficulty: 'medium',
    instructions:
      'WindowsAutoUpdateSvc runs as LocalSystem, and C:\\ProgramData\\AutoUpdater is writable by anyone (confirm with icacls if you haven\'t already). Overwrite its binary, restart the service with sc, then find the flag the "SYSTEM" execution drops next to it and save it to a file called flag.txt in your home directory.',
    hint: 'echo can overwrite a file the same way it creates one - then sc start reloads the (new) binary.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'flag.txt') ?? ''
      return content.trim() === 'FLAG{service_binary_hijack}'
    },
  },
  's3-unquoted-path': {
    title: 'Exploit an Unquoted Service Path',
    difficulty: 'medium',
    instructions:
      'LegacyAppSvc\'s binary path is "C:\\Program Files\\Legacy App\\svc.exe" - unquoted, with spaces. Plant a file at one of the paths Windows would try first (C:\\Program.exe is the simplest), restart the service, then save the flag it drops to a file called unquoted.txt in your home directory.',
    hint: 'An unquoted path with spaces gets tried one space-delimited segment at a time, starting from the shortest.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'unquoted.txt') ?? ''
      return content.trim() === 'FLAG{unquoted_service_path}'
    },
  },
  's3-registry-run-key': {
    title: 'Find Existing Persistence',
    difficulty: 'easy',
    instructions: 'Check the current user\'s Run key for anything auto-starting on login. Save just the suspicious value\'s name to a file called runkey.txt.',
    hint: 'reg query <key> lists every value under that key.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'runkey.txt') ?? ''
      return content.includes('Updater')
    },
  },
  's3-registry-persist': {
    title: 'Plant Your Own Persistence',
    difficulty: 'medium',
    instructions: 'Add a value named Persist to HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run, pointing at C:\\Temp\\payload.exe.',
    hint: 'reg add <key> /v <name> /t <type> /d <value>.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const value = regValue(vm, 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', 'Persist')
      return !!value && value.includes('payload.exe')
    },
  },
  's3-schtasks-persist': {
    title: 'Schedule SYSTEM Persistence',
    difficulty: 'medium',
    instructions: 'Create a scheduled task named WindowsUpdate that runs C:\\Temp\\payload.exe at logon, as SYSTEM.',
    hint: 'schtasks /create needs /tn, /tr, /sc, and /ru.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const task = hasTask(vm, 'WindowsUpdate')
      return !!task && task.runAs.toUpperCase() === 'SYSTEM'
    },
  },
  's3-net-user-enum': {
    title: 'Enumerate the Administrator Account',
    difficulty: 'easy',
    instructions: 'Look up the built-in Administrator account\'s details and save its comment field to a file called admininfo.txt.',
    hint: 'net user <name> shows one account\'s full details.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'admininfo.txt') ?? ''
      return content.includes('Built-in account for administering the computer')
    },
  },
  's3-net-localgroup': {
    title: 'Audit the Administrators Group',
    difficulty: 'easy',
    instructions: 'List the members of the local Administrators group - one of them shouldn\'t be there. Save the full member list to a file called admins.txt.',
    hint: 'net localgroup <name> lists members of that group.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'admins.txt') ?? ''
      return content.includes('svc_deploy')
    },
  },
  's3-tasklist-hunt': {
    title: 'Spot the Suspicious Process',
    difficulty: 'medium',
    instructions: 'One process in the running list doesn\'t belong alongside the normal Windows processes. Save just its image name to a file called proc.txt.',
    hint: 'tasklist lists every running process by name and PID.',
    points: 1,
    verify: (userId) => {
      const vm = peekVm(userId)
      if (!vm) return false
      const content = readFileAt(vm, HOME + 'proc.txt') ?? ''
      return content.trim().toLowerCase() === 'update.exe'
    },
  },
}

winSandboxRouter.get('/tasks/:taskId', async (req: AuthedRequest, res) => {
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

winSandboxRouter.post('/tasks/:taskId/check', sandboxExecLimiter, async (req: AuthedRequest, res) => {
  const taskId = String(req.params.taskId)
  const task = TASKS[taskId]
  if (!task) {
    res.status(404).json({ error: 'Unknown task' })
    return
  }
  const sessionId = sessionIdForTask(taskId)
  if (sessionId && (await blockIfHidden(req, res, sessionId))) return
  const correct = task.verify(req.userId!)
  if (correct) {
    await pool.query(
      'INSERT IGNORE INTO sandbox_task_completions (user_id, task_id) VALUES (:userId, :taskId)',
      { userId: req.userId, taskId },
    )
  }
  res.json({ correct })
})

import { createVm, promptFor, runCommand, type Vm } from './vm.ts'

// Session lifecycle mirrors sandbox/manager.ts's real Docker sessions
// (manual start/stop, idle reclaim, hard cap) even though there's no
// container underneath - same UX contract either way: nothing spins up
// until the student clicks "Start Machine", and nothing lingers forever.
const IDLE_TIMEOUT_MS = 10 * 60 * 1000
const HARD_LIFETIME_MS = 2 * 60 * 60 * 1000

interface Session {
  vm: Vm
  idleTimer: ReturnType<typeof setTimeout>
  hardTimer: ReturnType<typeof setTimeout>
}

const sessions = new Map<string, Session>()

function destroySession(userId: string) {
  const session = sessions.get(userId)
  if (!session) return
  sessions.delete(userId)
  clearTimeout(session.idleTimer)
  clearTimeout(session.hardTimer)
}

function armIdleTimer(userId: string, session: Session) {
  clearTimeout(session.idleTimer)
  session.idleTimer = setTimeout(() => destroySession(userId), IDLE_TIMEOUT_MS)
}

export function getOrCreateSession(userId: string): Vm {
  const existing = sessions.get(userId)
  if (existing) {
    armIdleTimer(userId, existing)
    return existing.vm
  }
  const vm = createVm()
  const session: Session = {
    vm,
    idleTimer: setTimeout(() => destroySession(userId), IDLE_TIMEOUT_MS),
    hardTimer: setTimeout(() => destroySession(userId), HARD_LIFETIME_MS),
  }
  sessions.set(userId, session)
  return vm
}

export function stopSession(userId: string) {
  destroySession(userId)
}

export function hasSession(userId: string) {
  return sessions.has(userId)
}

export function getVm(userId: string): Vm | undefined {
  return sessions.get(userId)?.vm
}

/** Runs one line in the student's existing session - errors if they never
 *  clicked "Start Machine" first, same contract as the Linux sandbox. */
export function execLine(userId: string, line: string): { prompt: string; output: string } | { error: string } {
  const session = sessions.get(userId)
  if (!session) return { error: 'Your practice shell isn\'t running - start it and try again.' }
  armIdleTimer(userId, session)
  const output = runCommand(session.vm, line)
  return { prompt: promptFor(session.vm), output }
}

/** Reads current VM state without running a command - used by task
 *  verify() functions in routes/winSandbox.ts. */
export function peekVm(userId: string): Vm | undefined {
  return sessions.get(userId)?.vm
}

import Docker from 'dockerode'

// One real, isolated Docker container per student, running the Session 2
// practice image (sandbox/Dockerfile) - never given network access, host
// capabilities, or elevated privileges. See sandbox/Dockerfile for the full
// hardening rationale (no network, dropped capabilities down to just the
// handful sudo/su need, resource caps, ephemeral).
const docker = new Docker()

export const IMAGE = 'cyberlabs-sandbox:latest'
const LABEL_KEY = 'cyberlabs.sandbox'

// Sized for the current student population (37 across all groups, largest
// group 26) plus headroom, not just an arbitrary small number - each
// container is capped at 128MB/0.5 vCPU, so even every slot filled at once
// stays well within this VPS's 11GB RAM / 6 vCPU. Bump this if enrollment
// grows meaningfully past ~50.
const MAX_CONCURRENT_SESSIONS = 50
const IDLE_TIMEOUT_MS = 10 * 60 * 1000 // no input for 10 min -> reclaimed
// Once this expires the container is destroyed - but that's not a lockout:
// getOrCreateSession() just creates a fresh one the next time the student
// hits "Start Machine", same as any other closed session.
const HARD_LIFETIME_MS = 2 * 60 * 60 * 1000 // reclaimed after 2h regardless

interface Session {
  container: Docker.Container
  idleTimer: ReturnType<typeof setTimeout>
  hardTimer: ReturnType<typeof setTimeout>
}

const sessions = new Map<string, Session>()

async function destroySession(userId: string) {
  const session = sessions.get(userId)
  if (!session) return
  sessions.delete(userId)
  clearTimeout(session.idleTimer)
  clearTimeout(session.hardTimer)
  try {
    await session.container.remove({ force: true })
    console.log(`[sandbox] destroyed container ${session.container.id.slice(0, 12)} for ${userId}`)
  } catch (err) {
    console.error('[sandbox] failed to remove container for', userId, err)
  }
}

function armIdleTimer(userId: string, session: Session) {
  clearTimeout(session.idleTimer)
  session.idleTimer = setTimeout(() => destroySession(userId), IDLE_TIMEOUT_MS)
}

/** Call on every keystroke/input from the student's terminal - keeps an
 *  active session alive past the idle timeout without touching the hard cap. */
export function touchSession(userId: string) {
  const session = sessions.get(userId)
  if (session) armIdleTimer(userId, session)
}

export function hasSession(userId: string) {
  return sessions.has(userId)
}

/** Returns the student's existing container, or creates a new one - one at a
 *  time per user (starting a "new" session just reuses the live one), capped
 *  globally so a burst of students can't exhaust the host. */
export async function getOrCreateSession(userId: string): Promise<{ container: Docker.Container } | { error: string }> {
  const existing = sessions.get(userId)
  if (existing) {
    armIdleTimer(userId, existing)
    return { container: existing.container }
  }

  if (sessions.size >= MAX_CONCURRENT_SESSIONS) {
    return { error: 'The practice terminal is at capacity right now - please try again in a few minutes.' }
  }

  const container = await docker.createContainer({
    Image: IMAGE,
    Cmd: ['/bin/bash'],
    Tty: true,
    OpenStdin: true,
    StdinOnce: false,
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    Hostname: 'sandbox',
    Labels: { [LABEL_KEY]: 'true', 'cyberlabs.user': userId },
    HostConfig: {
      NetworkMode: 'none',
      Memory: 128 * 1024 * 1024,
      MemorySwap: 128 * 1024 * 1024,
      NanoCpus: 500_000_000, // 0.5 vCPU
      PidsLimit: 64,
      CapDrop: ['ALL'],
      // Just enough for sudo/su to actually work as a teaching tool - none of
      // these grant anything outside the container (no NET_ADMIN/NET_RAW,
      // no SYS_ADMIN/SYS_MODULE/SYS_PTRACE - the genuinely dangerous ones
      // stay dropped, and NetworkMode: none makes NET_* moot anyway).
      CapAdd: ['SETUID', 'SETGID', 'DAC_OVERRIDE', 'CHOWN', 'FOWNER', 'AUDIT_WRITE'],
      ExtraHosts: ['sandbox:127.0.0.1'],
      AutoRemove: true,
      // Belt-and-suspenders on top of the caps above: no core dumps (nothing
      // to scrape memory contents from later), and low fd/process ceilings
      // so a fork-bomb-adjacent script can't exhaust host-visible resources
      // before PidsLimit even kicks in. NOT setting `no-new-privileges` here
      // - it would block setuid entirely, which breaks the sudo/su escalation
      // this sandbox exists to teach (s2-su-dash, s2-sudo-list, s2-privesc-flag
      // all depend on it actually working). Not using ReadonlyRootfs either -
      // the seeded practice/ files and every task's file-writing verify()
      // check assume a writable home directory throughout the container's
      // life, not just at build time.
      Ulimits: [
        { Name: 'core', Soft: 0, Hard: 0 },
        { Name: 'nofile', Soft: 256, Hard: 256 },
        { Name: 'nproc', Soft: 64, Hard: 64 },
      ],
    },
  })
  await container.start()
  console.log(`[sandbox] started container ${container.id.slice(0, 12)} for ${userId}`)

  const session: Session = {
    container,
    idleTimer: setTimeout(() => destroySession(userId), IDLE_TIMEOUT_MS),
    hardTimer: setTimeout(() => destroySession(userId), HARD_LIFETIME_MS),
  }
  sessions.set(userId, session)

  return { container }
}

export async function stopSession(userId: string) {
  await destroySession(userId)
}

/** Runs a one-off command inside the student's already-running container -
 *  separate from the interactive attach() stream used for the live terminal,
 *  so grading a task never interferes with (or leaks output into) whatever
 *  the student is actively typing. Used to verify practical tasks for real,
 *  against the actual filesystem state inside their sandbox. */
export async function execInSandbox(userId: string, cmd: string): Promise<{ stdout: string } | { error: string }> {
  const session = sessions.get(userId)
  if (!session) {
    return { error: 'Your sandbox isn\'t running - start it and try the task again.' }
  }
  armIdleTimer(userId, session)

  const exec = await session.container.exec({
    Cmd: ['/bin/bash', '-lc', cmd],
    User: 'student',
    AttachStdout: true,
    AttachStderr: true,
  })
  const stream = await exec.start({ hijack: true, stdin: false })

  return new Promise((resolve) => {
    let stdout = ''
    const stdoutSink = { write: (chunk: Buffer) => { stdout += chunk.toString('utf8') } }
    const stderrSink = { write: () => {} }
    session.container.modem.demuxStream(stream, stdoutSink, stderrSink)
    stream.on('end', () => resolve({ stdout }))
    stream.on('error', () => resolve({ stdout }))
  })
}

/** Run once at API startup - if the process crashed or was force-killed last
 *  time, any containers it forgot about (AutoRemove only fires on a clean
 *  stop) are still sitting there. Nothing here depends on in-memory state,
 *  so it works across restarts. */
export async function reapOrphanedContainers() {
  const containers = await docker.listContainers({
    all: true,
    filters: JSON.stringify({ label: [LABEL_KEY] }),
  })
  if (containers.length === 0) return
  await Promise.all(
    containers.map((c) => docker.getContainer(c.Id).remove({ force: true }).catch(() => {})),
  )
  console.log(`[sandbox] reaped ${containers.length} orphaned container(s) on startup`)
}

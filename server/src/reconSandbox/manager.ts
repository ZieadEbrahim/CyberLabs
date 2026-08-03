import Docker from 'dockerode'

// Session 4's recon lab. Unlike Session 2's sandbox (server/src/sandbox/manager.ts,
// --network none, one container per student), this is TWO kinds of container:
//  - one shared, singleton "target" box (recon-sandbox/target/Dockerfile) with a
//    fixed IP, running real (fake-content) FTP/SSH/HTTP/SMB services
//  - one network-capable "attacker" box per student (recon-sandbox/attacker/Dockerfile),
//    same per-user session/idle/hard-cap lifecycle as Session 2's sandbox
// Both live on one isolated Docker bridge network with no route to the
// internet or the host, so students get a real IP and real nmap/curl/
// smbclient output without any real-world exposure.
//
// Attacker containers ALSO join a second network, `cyberlabs-recon-egress`
// (EGRESS_NETWORK_NAME below) - unlike the isolated one, this one has a real
// route to the internet, but a host-level firewall rule (set up once via
// deploy/network/setup-recon-egress.sh, NOT by this app - see that script's
// comments) restricts it to outbound port 53 only. That's what lets the
// "live internet OSINT" tasks run a real `dig` against a real, legal
// practice domain (zonetransfer.me) without opening the box up to reach any
// other real service on the internet - nmap/curl/anything else still only
// ever reaches the isolated target on cyberlabs-recon-net.
//
// Known simplification: every student's attacker container shares this one
// bridge network, so in principle two students' containers could reach each
// other directly (there's nothing interesting to find if they did - no
// services are exposed on the attacker image). Fully isolating each student
// onto their own point-to-point network with the target would need one
// Docker network per active student instead of one for the whole app; not
// worth the extra complexity for what's on offer here.
const docker = new Docker()

export const ATTACKER_IMAGE = 'cyberlabs-recon-attacker:latest'
export const TARGET_IMAGE = 'cyberlabs-recon-target:latest'
const NETWORK_NAME = 'cyberlabs-recon-net'
const NETWORK_SUBNET = '172.30.0.0/24'
const NETWORK_GATEWAY = '172.30.0.1'
export const TARGET_IP = '172.30.0.10'
const TARGET_CONTAINER_NAME = 'cyberlabs-recon-target'
const EGRESS_NETWORK_NAME = 'cyberlabs-recon-egress'
const EGRESS_BRIDGE_NAME = 'recon-egress0'

const LABEL_KEY = 'cyberlabs.recon-sandbox'

// Same sizing rationale as Session 2's sandbox (server/src/sandbox/manager.ts) -
// one container per student, capped well under this host's real capacity.
const MAX_CONCURRENT_SESSIONS = 50
const IDLE_TIMEOUT_MS = 10 * 60 * 1000
const HARD_LIFETIME_MS = 2 * 60 * 60 * 1000

interface Session {
  container: Docker.Container
  idleTimer: ReturnType<typeof setTimeout>
  hardTimer: ReturnType<typeof setTimeout>
}

const sessions = new Map<string, Session>()

/** Creates the isolated bridge network once, if it doesn't already exist -
 *  `Internal: true` means Docker never gives it a default route out, so
 *  nothing inside can reach the real internet or the host, only the other
 *  containers on this same network. Safe to call on every boot. */
async function ensureNetwork(): Promise<void> {
  const networks = await docker.listNetworks({ filters: JSON.stringify({ name: [NETWORK_NAME] }) })
  if (networks.some((n) => n.Name === NETWORK_NAME)) return
  await docker.createNetwork({
    Name: NETWORK_NAME,
    Driver: 'bridge',
    Internal: true,
    IPAM: { Config: [{ Subnet: NETWORK_SUBNET, Gateway: NETWORK_GATEWAY }] },
  })
  console.log(`[recon-sandbox] created network ${NETWORK_NAME} (${NETWORK_SUBNET})`)
}

/** Creates the DNS-only egress network if missing, with the SAME fixed
 *  bridge name deploy/network/setup-recon-egress.sh uses - so however this
 *  network first comes into existence (that script running at boot, or this
 *  function as a fallback), the host firewall rule (which targets the
 *  bridge by that fixed name) applies to it correctly. This function alone
 *  does NOT make the network DNS-only - the iptables rule is what actually
 *  restricts it, and that's set up by the script/systemd unit, not here
 *  (this process doesn't run as root and has no business touching the
 *  host's firewall). If that script hasn't run, this network will have
 *  completely unrestricted internet access - see deploy/network/README.md. */
async function ensureEgressNetwork(): Promise<void> {
  const networks = await docker.listNetworks({ filters: JSON.stringify({ name: [EGRESS_NETWORK_NAME] }) })
  if (networks.some((n) => n.Name === EGRESS_NETWORK_NAME)) return
  await docker.createNetwork({
    Name: EGRESS_NETWORK_NAME,
    Driver: 'bridge',
    Options: { 'com.docker.network.bridge.name': EGRESS_BRIDGE_NAME },
  })
  console.log(`[recon-sandbox] created network ${EGRESS_NETWORK_NAME} (bridge: ${EGRESS_BRIDGE_NAME}) - verify deploy/network/setup-recon-egress.sh has run so this is actually DNS-only`)
}

/** Creates (or reuses) the single shared target container at a fixed IP -
 *  one instance for the whole app, not per-student. Port scanning is
 *  stateless and read-only against this box, so every student hitting the
 *  same target concurrently is fine - nobody's actions affect anyone else's
 *  results. */
async function ensureTarget(): Promise<void> {
  const existing = docker.getContainer(TARGET_CONTAINER_NAME)
  try {
    const info = await existing.inspect()
    if (info.State.Running) return
    await existing.start()
    console.log('[recon-sandbox] restarted existing target container')
    return
  } catch {
    // Doesn't exist yet - fall through and create it.
  }

  const container = await docker.createContainer({
    name: TARGET_CONTAINER_NAME,
    Image: TARGET_IMAGE,
    Hostname: 'target',
    Labels: { [LABEL_KEY]: 'target' },
    NetworkingConfig: {
      EndpointsConfig: {
        [NETWORK_NAME]: { IPAMConfig: { IPv4Address: TARGET_IP } },
      },
    },
    HostConfig: {
      NetworkMode: NETWORK_NAME,
      Memory: 256 * 1024 * 1024,
      MemorySwap: 256 * 1024 * 1024,
      NanoCpus: 500_000_000,
      PidsLimit: 128,
      RestartPolicy: { Name: 'unless-stopped' },
    },
  })
  await container.start()
  console.log(`[recon-sandbox] started target container at ${TARGET_IP}`)
}

/** Run once at API startup - makes sure the network and shared target exist
 *  before any student can start an attacker container, and reaps any
 *  attacker containers left over from a crashed/force-killed previous run
 *  (mirrors server/src/sandbox/manager.ts's reapOrphanedContainers). */
export async function ensureReconInfra(): Promise<void> {
  await ensureNetwork()
  await ensureEgressNetwork()
  await ensureTarget()
  const orphans = await docker.listContainers({
    all: true,
    filters: JSON.stringify({ label: [`${LABEL_KEY}=attacker`] }),
  })
  if (orphans.length > 0) {
    await Promise.all(orphans.map((c) => docker.getContainer(c.Id).remove({ force: true }).catch(() => {})))
    console.log(`[recon-sandbox] reaped ${orphans.length} orphaned attacker container(s) on startup`)
  }
}

async function destroySession(userId: string) {
  const session = sessions.get(userId)
  if (!session) return
  sessions.delete(userId)
  clearTimeout(session.idleTimer)
  clearTimeout(session.hardTimer)
  try {
    await session.container.remove({ force: true })
    console.log(`[recon-sandbox] destroyed attacker container ${session.container.id.slice(0, 12)} for ${userId}`)
  } catch (err) {
    console.error('[recon-sandbox] failed to remove attacker container for', userId, err)
  }
}

function armIdleTimer(userId: string, session: Session) {
  clearTimeout(session.idleTimer)
  session.idleTimer = setTimeout(() => destroySession(userId), IDLE_TIMEOUT_MS)
}

export function touchSession(userId: string) {
  const session = sessions.get(userId)
  if (session) armIdleTimer(userId, session)
}

export function hasSession(userId: string) {
  return sessions.has(userId)
}

export async function getOrCreateSession(userId: string): Promise<{ container: Docker.Container } | { error: string }> {
  const existing = sessions.get(userId)
  if (existing) {
    armIdleTimer(userId, existing)
    return { container: existing.container }
  }

  if (sessions.size >= MAX_CONCURRENT_SESSIONS) {
    return { error: 'The recon lab is at capacity right now - please try again in a few minutes.' }
  }

  await ensureTarget()

  const container = await docker.createContainer({
    Image: ATTACKER_IMAGE,
    Cmd: ['/bin/bash'],
    Tty: true,
    OpenStdin: true,
    StdinOnce: false,
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    Hostname: 'attacker',
    Labels: { [LABEL_KEY]: 'attacker', 'cyberlabs.user': userId },
    NetworkingConfig: { EndpointsConfig: { [NETWORK_NAME]: {} } },
    HostConfig: {
      NetworkMode: NETWORK_NAME,
      Memory: 128 * 1024 * 1024,
      MemorySwap: 128 * 1024 * 1024,
      NanoCpus: 500_000_000,
      PidsLimit: 64,
      // nmap's TCP connect scan (-sT) and version detection (-sV) run fine
      // fully unprivileged - the one capability actually needed back is
      // NET_RAW, purely so `ping` (a real ICMP raw socket) works for the
      // ICMP-vs-ARP discovery content this session teaches. Granting it here
      // is low-risk specifically because this container's only network is
      // the isolated, internet-less cyberlabs-recon-net bridge - there's
      // nothing reachable to craft a raw packet at except the one target
      // container. NET_ADMIN stays dropped; nothing here needs it.
      CapDrop: ['ALL'],
      CapAdd: ['NET_RAW'],
      AutoRemove: true,
      Ulimits: [
        { Name: 'core', Soft: 0, Hard: 0 },
        { Name: 'nofile', Soft: 256, Hard: 256 },
        { Name: 'nproc', Soft: 64, Hard: 64 },
      ],
    },
  })
  await container.start()

  // Second network, joined after start (Docker's NetworkingConfig at create
  // time only reliably attaches the network named in HostConfig.NetworkMode -
  // attaching a second one needs an explicit connect call). DNS-only egress,
  // see EGRESS_NETWORK_NAME's comment above and deploy/network/setup-recon-egress.sh.
  await ensureEgressNetwork()
  await docker.getNetwork(EGRESS_NETWORK_NAME).connect({ Container: container.id })

  console.log(`[recon-sandbox] started attacker container ${container.id.slice(0, 12)} for ${userId}`)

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

/** Same one-off exec pattern as Session 2's execInSandbox - runs a command
 *  inside the student's own attacker container for real and returns its
 *  output, separate from the interactive attach() stream. */
export async function execInReconSandbox(userId: string, cmd: string): Promise<{ stdout: string } | { error: string }> {
  const session = sessions.get(userId)
  if (!session) {
    return { error: "Your recon box isn't running - start it and try the task again." }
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

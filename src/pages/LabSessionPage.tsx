import { Link, useParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import MatchGame from '@/components/content/MatchGame'
import Quiz from '@/components/content/Quiz'
import FillInBlank from '@/components/content/FillInBlank'
import SandboxTerminal from '@/components/content/SandboxTerminal'
import SandboxTask from '@/components/content/SandboxTask'
import SessionUnavailable from '@/components/content/SessionUnavailable'
import PageLoader from '@/components/layout/PageLoader'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import type { QuizQuestion, FibQuestion } from '@/data/schemas'

const SESSION_TITLES: Record<string, string> = {
  'session-1': 'Session 1 · Introduction to Networking',
  'session-2': 'Session 2 · Linux Fundamentals & Core Command Line',
}

const QUIZ: QuizQuestion[] = [
  { q: 'Which of these best describes a WAN?', o: ['A single office network', 'Connects LANs that are geographically far apart', 'A wireless-only network', 'A single device\'s address'], a: 1, w: 'A Wide Area Network links LANs that are far apart - a company connecting offices in different cities, for example.' },
  { q: 'Which OSI layer do switches mainly operate at?', o: ['Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 4 (Transport)'], a: 1, w: "Switches forward traffic using MAC addresses - that's Layer 2, the Data Link layer." },
  { q: 'Common interview question: what is the key functional difference between TCP and UDP?', o: ['TCP works over Wi-Fi only', 'TCP guarantees delivery and order, UDP does not', 'UDP is only used for email', 'There is no real difference'], a: 1, w: 'TCP is connection-oriented and reliable (handshake, retransmission, ordering). UDP just sends - faster, but with zero delivery guarantee.' },
  { q: 'Which of these is a private (internal-only) IP address?', o: ['8.8.8.8', '192.168.1.5', '1.1.1.1', '172.32.0.1'], a: 1, w: '192.168.x.x is a reserved private range. 172.32.0.1 is just outside the private 172.16–172.31 block, and the others are public DNS resolvers.' },
  { q: 'What does the loopback address 127.0.0.1 point to?', o: ['The default gateway', 'A public DNS server', 'The same machine you\'re on', "Your ISP's router"], a: 2, w: '127.0.0.1 (localhost) always points back at the machine you\'re running it from - it tests your own network stack, not anything on the wire.' },
  { q: 'What port does HTTPS use by default?', o: ['21', '80', '443', '22'], a: 2, w: 'HTTPS (encrypted web) uses port 443. Port 80 is plain HTTP.' },
  { q: 'Which port does SSH use by default?', o: ['21', '22', '23', '25'], a: 1, w: 'SSH (encrypted remote shell access) listens on port 22 by default.' },
  { q: 'Common interview question: what problem does NAT solve for a home or office network?', o: ['It encrypts all traffic automatically', 'It lets many private-IP devices share one public IP address', 'It assigns MAC addresses to new devices', 'It blocks all incoming connections'], a: 1, w: "NAT rewrites private source addresses to the router's one public IP on the way out, and remembers how to route replies back - which is exactly how a whole household shares one Internet connection." },
  { q: 'Which network device connects different networks and directs traffic based on IP address?', o: ['Switch', 'Router', 'Access point', 'Hub'], a: 1, w: 'A router operates at Layer 3 and forwards traffic between different networks based on IP address - a switch instead moves traffic within one network by MAC address.' },
  { q: 'What does a firewall primarily do?', o: ['Speeds up your Wi-Fi', 'Assigns IP addresses', 'Filters traffic against a rule set', 'Translates domain names to IPs'], a: 2, w: "A firewall inspects traffic and allows or blocks it based on rules - it's usually the first real obstacle between an attacker and a network." },
  { q: "What's it called when each layer wraps data in its own header on the way down the stack?", o: ['Decapsulation', 'Fragmentation', 'Encapsulation', 'Routing'], a: 2, w: "Encapsulation = wrapping data with each layer's header on the way down. Unwrapping it at the destination is decapsulation." },
  { q: "What's usually the first step when your browser loads a page by domain name?", o: ['TCP handshake', 'DNS lookup', 'HTTP request', 'Decapsulation'], a: 1, w: 'Your device first has to resolve the domain name to an IP address via DNS before it can open a connection to anything.' },
  { q: 'What does ARP resolve an IP address to?', o: ['A domain name', 'A MAC address', 'A port number', 'A subnet mask'], a: 1, w: 'ARP exists purely to answer "which MAC address does this IP belong to on the local network?"' },
  { q: "In DHCP's DORA process, which step is the initial broadcast asking for an IP?", o: ['Offer', 'Discover', 'Request', 'Acknowledge'], a: 1, w: 'Discover comes first - the new device has no IP yet, so it has to broadcast to find a DHCP server at all.' },
  { q: "Which DNS record type stores a domain's IPv4 address?", o: ['MX', 'CNAME', 'A', 'NS'], a: 2, w: 'An "A" record maps a domain name straight to an IPv4 address. AAAA is the IPv6 equivalent.' },
  { q: 'What is the correct order of the TCP 3-way handshake?', o: ['ACK, SYN, SYN-ACK', 'SYN, SYN-ACK, ACK', 'SYN-ACK, SYN, ACK', 'SYN, ACK, SYN-ACK'], a: 1, w: 'SYN opens, SYN-ACK confirms both directions, ACK finishes it - then real data can flow.' },
  { q: 'A /26 subnet has how many usable host addresses?', o: ['30', '62', '126', '254'], a: 1, w: 'A /26 leaves 6 host bits (2^6 = 64 addresses), minus 2 reserved for network and broadcast = 62 usable.' },
  { q: 'Which IP header field decrements at every router hop and causes the packet to be dropped at zero?', o: ['Checksum', 'TTL', 'Sequence number', 'Port number'], a: 1, w: "TTL (Time To Live) stops a misrouted packet from looping the Internet forever - it's also exactly what traceroute exploits to map a path hop-by-hop." },
]

const FIB: FibQuestion[] = [
  { q: 'What do we call a network that spans a single building or campus?', answer: 'LAN' },
  { q: 'What port does HTTPS use by default?', answer: '443' },
  { q: 'What port does Telnet use by default?', answer: '23' },
  { q: "What's the loopback IP address every machine has?", answer: '127.0.0.1' },
  { q: 'How many usable host addresses are in a /24 network?', answer: '254' },
  { q: 'Which OSI layer number do switches operate at?', answer: '2' },
  { q: 'Which layer of the TCP/IP model handles protocols like HTTP and DNS?', answer: 'application' },
  { q: 'What network device connects devices within the same network using MAC addresses?', answer: 'switch' },
  { q: 'What network device connects different networks based on IP address?', answer: 'router' },
  { q: "What's the term for wrapping data in a new header at each layer, going down the stack?", answer: 'encapsulation' },
  { q: 'What protocol resolves an IP address to a MAC address on a local network?', answer: 'ARP' },
  { q: "What's the acronym for DHCP's four-step process (Discover, Offer, Request, Acknowledge)?", answer: 'DORA' },
]

// Trimmed from 20 down to just the 3 questions this sandbox genuinely can't
// grade hands-on: no systemd running as PID 1 (systemctl), no network
// (apt-get update), and no way to reboot the container mid-check (/tmp
// persistence). Everything else that used to be multiple-choice is now a
// real terminal task above instead - see server/src/routes/sandbox.ts.
const LINUX_QUIZ: QuizQuestion[] = [
  { q: 'Which directory is cleared automatically on reboot?', o: ['/home', '/tmp', '/etc', '/root'], a: 1, w: '/tmp is explicitly for temporary files - nothing there is guaranteed to survive a restart.' },
  { q: 'Which command checks whether a systemd service is currently running?', o: ['systemctl enable name', 'systemctl status name', 'systemctl start name', 'systemctl list name'], a: 1, w: 'systemctl status shows whether a service is active, running, or failed, without changing its state.' },
  { q: 'Before installing new software with apt, which command should you run first?', o: ['apt-get install', 'apt-get update', 'apt-get remove', 'apt-cache search'], a: 1, w: 'apt-get update refreshes the local package list, so the install that follows isn\'t working from stale information.' },
]

const LINUX_FIB: FibQuestion[] = [
  { q: 'What command prints the name of the currently logged-in user?', answer: 'whoami' },
  { q: "What character is a shortcut for a user's home directory?", answer: '~' },
  { q: "What's the general term for feeding one command's output into another command's input?", answer: 'piping' },
  { q: 'Which file lists every group and its members on a Linux system?', answer: '/etc/group' },
  { q: 'What command switches you to another user account for the rest of the session?', answer: 'su' },
  { q: 'What command runs a single command with root privileges, without fully switching users?', answer: 'sudo' },
  { q: 'What init system does systemctl control on most modern distributions?', answer: 'systemd' },
  { q: 'What single permission number represents read + write + execute together?', answer: '7' },
  { q: 'What command searches the entire filesystem for a file by name?', answer: 'find' },
  { q: "What do we call a file or directory whose name starts with a dot?", answer: 'hidden' },
  { q: 'Which command safely edits the sudoers configuration file?', answer: 'visudo' },
  { q: 'What tool installs a standalone .deb package file directly?', answer: 'dpkg' },
]

function Session2Labs() {
  return (
    <>
      <SandboxTerminal />
      <SandboxTask taskId="s2-pwd-location" />
      <SandboxTask taskId="s2-hidden-ls" />
      <SandboxTask taskId="s2-leaked-password" />
      <SandboxTask taskId="s2-grep-recursive" />
      <SandboxTask taskId="s2-copy-here" />
      <SandboxTask taskId="s2-cleanup-rm" />
      <SandboxTask taskId="s2-or-operator" />
      <SandboxTask taskId="s2-redirect-both" />
      <SandboxTask taskId="s2-pipe-count" />
      <SandboxTask taskId="s2-path-tool" />
      <SandboxTask taskId="s2-passwd-uid" />
      <SandboxTask taskId="s2-shadow-file" />
      <SandboxTask taskId="s2-su-dash" />
      <SandboxTask taskId="s2-sudo-list" />
      <SandboxTask taskId="s2-etc-count" />
      <SandboxTask taskId="s2-chmod-600" />
      <SandboxTask taskId="s2-chmod-750" />
      <SandboxTask taskId="s2-harden-script" />
      <SandboxTask taskId="s2-suid-hunt" />
      <SandboxTask taskId="s2-privesc-flag" />
      <SandboxTask taskId="s2-brute-force-ip" />
      <SandboxTask taskId="s2-hidden-backdoor" />

      <div className="rounded-md border border-line bg-surface2 p-5.5">
        <h2 className="font-display text-lg text-net">Command ↔ Description - Matching Game</h2>
        <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Flip two cards to match a command with what it does. Match all pairs in as few moves as possible.</p>
        <MatchGame pairs={[
          ['ls', 'List files'],
          ['cd', 'Change directory'],
          ['pwd', 'Print directory'],
          ['grep', 'Search text'],
          ['chmod', 'Change permissions'],
          ['sudo', 'Run as root'],
          ['ps', 'List processes'],
          ['find', 'Search files'],
        ]} />
      </div>

      <div className="rounded-md border border-line bg-surface2 p-5.5">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Ice Breaker <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">3 QUESTIONS</span></h3>
        <p className="mt-1 text-sm text-muted">Zero stakes. Nothing here is graded or saved to a server - it's just a quick way to check what landed.</p>
        <div className="mt-4">
          <Quiz id="s2-quiz" questions={LINUX_QUIZ} />
        </div>
      </div>

      <div className="rounded-md border border-line bg-surface2 p-5.5">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Type It Out <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">12 SHORT ANSWERS</span></h3>
        <p className="mt-1 text-sm text-muted">Same idea, but you type the answer this time instead of picking one. Still no pressure.</p>
        <div className="mt-4">
          <FillInBlank id="s2-fib" questions={LINUX_FIB} />
        </div>
      </div>
    </>
  )
}

function Session1Labs() {
  return (
    <>
      <div className="rounded-md border border-line bg-surface2 p-5.5">
        <h2 className="font-display text-lg text-net">Port ↔ Service - Matching Game</h2>
        <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Flip two cards to match a port with the service that runs on it. Match all pairs in as few moves as possible.</p>
        <MatchGame pairs={[
          ['21', 'FTP'],
          ['22', 'SSH'],
          ['23', 'Telnet'],
          ['25', 'SMTP'],
          ['53', 'DNS'],
          ['80', 'HTTP'],
          ['443', 'HTTPS'],
          ['3389', 'RDP'],
        ]} />
      </div>

      <div className="rounded-md border border-line bg-surface2 p-5.5">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Ice Breaker <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">18 QUESTIONS</span></h3>
        <p className="mt-1 text-sm text-muted">Zero stakes. Nothing here is graded or saved to a server - it's just a quick way to check what landed.</p>
        <div className="mt-4">
          <Quiz id="s1-quiz" questions={QUIZ} />
        </div>
      </div>

      <div className="rounded-md border border-line bg-surface2 p-5.5">
        <h3 className="flex items-center gap-2.5 font-display text-lg">Type It Out <span className="rounded-full border border-amberx/40 bg-amberx/12 px-2.5 py-0.5 font-mono text-[11px] text-amberx">12 SHORT ANSWERS</span></h3>
        <p className="mt-1 text-sm text-muted">Same idea, but you type the answer this time instead of picking one. Still no pressure.</p>
        <div className="mt-4">
          <FillInBlank id="s1-fib" questions={FIB} />
        </div>
      </div>
    </>
  )
}

export default function LabSessionPage() {
  const { sessionId = '' } = useParams<{ sessionId: string }>()
  const title = SESSION_TITLES[sessionId] ?? 'Labs'
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()
  const { role } = useAuth()

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (!isVisible(sessionId) && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel={title} />
  }

  return (
    <Layout sessionLabel="Labs">
      <div className="mx-auto max-w-[900px] px-5.5 pt-14 pb-16">
        <Link to="/labs" className="font-mono text-xs text-muted no-underline hover:text-net">
          ← All labs
        </Link>
        <div className="mt-3 font-mono text-xs uppercase tracking-[2.5px] text-muted"># Labs</div>
        <h1 className="mt-2.5 mb-6 font-display text-3xl font-bold">{title}</h1>

        <div className="flex flex-col gap-5">
          {sessionId === 'session-1' && <Session1Labs />}
          {sessionId === 'session-2' && <Session2Labs />}
          {sessionId !== 'session-1' && sessionId !== 'session-2' && <p className="text-sm text-muted">No labs for this session yet.</p>}
        </div>
      </div>
    </Layout>
  )
}

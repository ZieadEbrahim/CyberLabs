import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import SessionHero from '@/components/content/SessionHero'
import AccordionToolbar from '@/components/content/AccordionToolbar'
import AccordionTask from '@/components/content/AccordionTask'
import SessionToc from '@/components/content/SessionToc'
import SessionSidebarNav from '@/components/content/SessionSidebarNav'
import Lens from '@/components/content/Lens'
import Card from '@/components/content/Card'
import DataTable from '@/components/content/DataTable'
import Term, { Hl } from '@/components/content/Term'
import OsiStack from '@/components/content/OsiStack'
import EncapNest from '@/components/content/EncapNest'
import FigureImage from '@/components/content/FigureImage'
import FlowSteps from '@/components/content/FlowSteps'
import SubnetCalculator from '@/components/content/SubnetCalculator'
import Gloss from '@/components/content/Gloss'
import SessionNotes from '@/components/content/SessionNotes'
import SessionAnnouncement from '@/components/content/SessionAnnouncement'
import DoneCard from '@/components/content/DoneCard'
import SessionUnavailable from '@/components/content/SessionUnavailable'
import PageLoader from '@/components/layout/PageLoader'
import { useAccordionRefs } from '@/hooks/useAccordionRefs'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import {
  Router, Waypoints, ShieldAlert, ExternalLink, Info, Download,
  Network, Globe, Layers, ArrowLeftRight, Hash, Plug, Server, Package,
  Binary, IdCard, Workflow, Compass, GitCompare, Handshake, Boxes,
  AppWindow, Lock, Link2, SlidersHorizontal, Route, Cable, Zap,
} from 'lucide-react'

// Ordered so nothing references a concept before it's actually taught -
// Network Devices comes right after the OSI overview (before the layer walk
// uses "router"/"switch" constantly), the layer walk itself goes bottom-up
// (Physical first, Application last - matching how a signal is actually
// built up into something meaningful), TCP vs UDP stays pinned right after
// Layer 4 (it's the full comparison of exactly what that layer just
// introduced), and TCP/IP Model comes after the full 7-layer walk as a
// synthesis rather than before it. Packet Structure (which names the
// SYN/ACK/FIN flags) comes right before the 3-Way Handshake that walks
// through those same flags.
const TOC = [
  { num: 1, title: 'What is Networking & Why It Matters' },
  { num: 2, title: 'Network Types: LAN, WAN & the Internet' },
  { num: 3, title: 'The OSI Model - Layers & Real-World Mapping' },
  { num: 4, title: 'Network Devices - Router, Switch & Firewall' },
  { num: 5, title: 'Layer 1: Physical' },
  { num: 6, title: 'Layer 2: Data Link' },
  { num: 7, title: 'Layer 3: Network' },
  { num: 8, title: 'Layer 4: Transport' },
  { num: 9, title: 'TCP vs UDP' },
  { num: 10, title: 'Layer 5: Session' },
  { num: 11, title: 'Layer 6: Presentation' },
  { num: 12, title: 'Layer 7: Application' },
  { num: 13, title: 'TCP/IP Model & Comparison with OSI' },
  { num: 14, title: 'IP Addressing - IPv4 Basics & Structure' },
  { num: 15, title: 'Deep Dive: Public vs Private IPs & Subnet Basics' },
  { num: 16, title: 'MAC Address & ARP Protocol' },
  { num: 17, title: 'DHCP Process - DORA Explained' },
  { num: 18, title: 'DNS Deep Dive - How Domains Resolve' },
  { num: 19, title: 'Ports & Common Services' },
  { num: 20, title: 'Packet Structure Basics' },
  { num: 21, title: 'The TCP 3-Way Handshake' },
  { num: 22, title: 'Packet Flow - How Data Moves Between Devices' },
]

export default function Session1() {
  const { setRef, expandAll, collapseAll, jumpTo, openedIndices } = useAccordionRefs(22)
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()
  const { role } = useAuth()
  const [searchParams] = useSearchParams()
  const jumpedRef = useRef(false)

  // Deep-linked from /labs or /resources (e.g. ?jump=19) - jump once the real
  // content is on screen, not before (refs aren't attached to anything yet
  // while still loading/locked/hidden).
  useEffect(() => {
    if (jumpedRef.current || visibilityLoading) return
    const jump = searchParams.get('jump')
    if (!jump) return
    const idx = TOC.findIndex((item) => String(item.num) === jump)
    if (idx === -1) return
    jumpedRef.current = true
    jumpTo(idx)
  }, [visibilityLoading, searchParams, jumpTo])

  // Wait for the real visibility flag before deciding - otherwise a hidden
  // session's content flashes on screen for a moment before this bounces
  // to the unavailable placeholder.
  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (!isVisible('session-1') && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel="Session 01 · Introduction to Networking" />
  }

  return (
    <Layout sessionLabel="Session 01 · Introduction to Networking">
      <SessionHero
        eyebrow="# Session 01"
        title="Introduction to"
        accent="Networking"
        sub="The foundation everything else in this program builds on. Before you can attack a network or defend one, you need to know what's actually happening when two devices talk to each other."
        meta={[{ value: '22', label: 'topics' }, { label: '~75 min read' }, { label: 'Track: Pentester & SOC' }]}
      />
      <SessionAnnouncement sessionId="session-1" />

      <div className="mx-auto mt-5 max-w-[1320px] px-5.5">
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-bluex/35 bg-bluex/6 p-4">
          <div className="flex items-start gap-2.5">
            <Info aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-bluex" />
            <div className="text-sm">
              <b className="font-display text-bluex">Before you start</b>
              <p className="mt-0.5 text-muted">No prior networking or security knowledge assumed - if you're comfortable using a computer and browsing the web, you're ready. Every term is explained the first time it comes up.</p>
            </div>
          </div>
          <a
            href="/cyberlabs-session-1-cheatsheet.pdf"
            download
            className="inline-flex flex-none items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[11.5px] text-muted no-underline transition hover:border-net hover:text-net"
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5" /> Cheat sheet (PDF)
          </a>
        </div>
      </div>

      <div className="mx-auto mt-5 max-w-[1320px] px-5.5">
        <div className="flex items-center justify-between font-mono text-xs text-muted">
          <span>Reading progress</span>
          <span>{openedIndices.size}/{TOC.length} sections</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={openedIndices.size} aria-valuemin={0} aria-valuemax={TOC.length} aria-label="Reading progress">
          <div className="h-full rounded-full bg-gradient-to-r from-net to-greenx transition-all" style={{ width: `${(openedIndices.size / TOC.length) * 100}%` }} />
        </div>
      </div>

      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5.5 lg:flex-row lg:items-start">
        <aside className="order-2 w-full flex-none lg:sticky lg:top-24 lg:order-1 lg:w-80">
          <div className="hidden lg:block">
            <SessionSidebarNav items={TOC} onJump={jumpTo} openedIndices={openedIndices} />
          </div>
          <div className="mt-4 mb-1.5 font-mono text-xs uppercase tracking-[2px] text-muted lg:mt-5"># My Notes</div>
          <SessionNotes sessionId="session-1" />
        </aside>

        <div className="order-1 min-w-0 max-w-[1020px] flex-1 lg:order-2">
        <AccordionToolbar onExpandAll={expandAll} onCollapseAll={collapseAll} />
        <div className="lg:hidden">
          <SessionToc items={TOC} onJump={jumpTo} />
        </div>

        <AccordionTask ref={setRef(0)} num={1} icon={Network} title="What is Networking & Why It Matters" defaultOpen>
          <p className="max-w-[760px] text-[16px]">
            A <b>network</b> is just two or more devices connected together so they can exchange data. That's the whole
            idea - a phone talking to a Wi-Fi router, a laptop talking to a web server on the other side of the planet,
            a server talking to a database three racks away. Every one of those conversations follows the same
            underlying rules.
          </p>
          <p className="mt-3 max-w-[760px]">
            Here's why this matters specifically for security: almost nothing in this field happens on a single,
            isolated machine anymore. Attackers scan networks to find live hosts, enumerate open ports to find running
            services, and move laterally from one compromised machine to the next - all of that is networking.
            Defenders build firewalls, segment networks, and watch traffic for anomalies - that's networking too.
            You can't secure or attack what you don't understand at the network level, which is why this is session
            one and not session eleven.
          </p>
          <Lens variant="red" label="Red team lens">
            the very first thing an attacker does in a real engagement is map the network: what's alive, what's
            listening, how traffic flows. Recon is a networking problem before it's anything else.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(1)} num={2} icon={Globe} title="Network Types: LAN, WAN & the Internet">
          <p className="max-w-[760px] text-[16px]">Networks are usually described by how big an area they cover and who owns the wires.</p>
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <Card><h3 className="font-display text-base text-net">LAN</h3><p className="mt-1.5 text-sm text-muted">Local Area Network. A single building, office, or campus - a home Wi-Fi network is a LAN. Short distances, high speed, usually one organization owns everything.</p></Card>
            <Card><h3 className="font-display text-base text-net">WAN</h3><p className="mt-1.5 text-sm text-muted">Wide Area Network. Connects LANs that are geographically far apart - a company linking its New York and London offices over leased lines or a VPN.</p></Card>
            <Card><h3 className="font-display text-base text-net">The Internet</h3><p className="mt-1.5 text-sm text-muted">The largest WAN there is - a network of networks. No single owner; thousands of independent networks (ISPs, universities, companies) interconnect and agree to route each other's traffic.</p></Card>
          </div>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/6/6e/LAN_WAN_scheme.svg"
            alt="Diagram of several LANs (local area networks) connected to each other over a WAN (wide area network)"
            caption="LANs connected together over a WAN"
            sourceHref="https://commons.wikimedia.org/wiki/File:LAN_WAN_scheme.svg"
          />
          <p className="mt-4">Everything you'll do in this program touches all three: labs run on a LAN, real engagements often span a WAN, and reconnaissance against public targets happens over the Internet.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(2)} num={3} icon={Layers} title="The OSI Model - Layers & Real-World Mapping">
          <p className="max-w-[760px] text-[16px]">The OSI (Open Systems Interconnection) model breaks networking into 7 layers. No single device implements it literally - it's a reference model, a shared vocabulary for talking about where a problem or a protocol lives.</p>
          <OsiStack />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/9/9d/OSI_Model_v2.svg"
            alt="The OSI model's 7 layers stacked from Physical at the bottom to Application at the top"
            caption="The OSI model, layers 1-7"
            sourceHref="https://commons.wikimedia.org/wiki/File:OSI_Model_v2.svg"
          />
          <p className="mt-4">A useful way to hold this in your head: the bottom layers move bits from one place to another; the top layers are about what those bits actually mean. When something breaks, "which layer is this?" is one of the first diagnostic questions a network engineer - or a pentester - asks. Each layer gets its own full section right after this one, starting from the bottom and building up - this is just the map before the trip.</p>

          <h3 className="mt-5.5 font-display text-base text-net">Real-world mapping: loading a webpage</h3>
          <DataTable
            headers={['OSI layer', "What's happening"]}
            rows={[
              ['7 - Application', 'Your browser builds an HTTP GET request'],
              ['6 - Presentation', 'TLS encrypts it (HTTPS)'],
              ['5 - Session', 'The connection to that server is tracked as one ongoing session'],
              ['4 - Transport', 'TCP breaks it into segments and guarantees delivery'],
              ['3 - Network', 'IP addresses the packet and routes it toward the server'],
              ['2 - Data Link', 'Ethernet/Wi-Fi frames it for the local hop (switch, access point)'],
              ['1 - Physical', 'Bits go out as electrical signal, light, or radio waves'],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(3)} num={4} icon={Server} title="Network Devices - Router, Switch & Firewall">
          <p className="max-w-[760px] text-[16px]">Three devices do most of the work of moving your traffic where it needs to go - worth meeting now, since the layer-by-layer walk right after this mentions "router" and "switch" constantly.</p>
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <Card>
              <Router className="h-7 w-7 text-net" strokeWidth={2} />
              <h3 className="mt-2 mb-1 font-display text-base text-net">Router</h3>
              <p className="text-sm text-muted">Connects different networks to each other and directs traffic between them, based on IP address. Operates at Layer 3.</p>
            </Card>
            <Card>
              <Waypoints className="h-7 w-7 text-bluex" strokeWidth={2} />
              <h3 className="mt-2 mb-1 font-display text-base text-bluex">Switch</h3>
              <p className="text-sm text-muted">Connects devices <i>within</i> the same network and forwards traffic based on MAC address. Operates at Layer 2.</p>
            </Card>
            <Card>
              <ShieldAlert className="h-7 w-7 text-redx" strokeWidth={2} />
              <h3 className="mt-2 mb-1 font-display text-base text-redx">Firewall</h3>
              <p className="text-sm text-muted">Inspects traffic against a rule set and blocks or allows it. Often the first real obstacle between an attacker and a network.</p>
            </Card>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <FigureImage
              src="https://upload.wikimedia.org/wikipedia/commons/e/ea/Router_TP-LINK.jpg"
              alt="A physical home/office router"
              caption="A router"
              sourceHref="https://commons.wikimedia.org/wiki/File:Router_TP-LINK.jpg"
            />
            <FigureImage
              src="https://upload.wikimedia.org/wikipedia/commons/9/94/Network_switch.png"
              alt="A physical network switch with multiple Ethernet ports"
              caption="A network switch"
              sourceHref="https://commons.wikimedia.org/wiki/File:Network_switch.png"
            />
            <FigureImage
              src="https://upload.wikimedia.org/wikipedia/commons/e/eb/Gateway_firewall.svg"
              alt="Diagram of a firewall sitting at the gateway between an internal network and the Internet"
              caption="A firewall at the network gateway"
              sourceHref="https://commons.wikimedia.org/wiki/File:Gateway_firewall.svg"
            />
          </div>
          <p className="mt-4">A typical small office chains all three: a switch fans out to every desk, a router connects that LAN to the outside world, and a firewall sits at that boundary deciding what's allowed to cross it. That router-facing side of the boundary is exactly what gets called the <b>default gateway</b> - a term you'll see again throughout this session.</p>
          <p className="mt-3 text-sm text-muted">Quick clarification, since it trips people up: a <b>modem</b> isn't one of the three above - it's the device that translates your ISP's incoming signal (cable, fiber, DSL) into Ethernet your router can actually use. Plenty of home "routers" are really a modem, router, and switch combined into one box.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(4)} num={5} icon={Zap} title="Layer 1: Physical">
          <p className="max-w-[760px] text-[16px]">Physical is the bottom of the stack - the actual transmission of raw bits as electrical signal, light, or radio waves. No addressing, no meaning, just signal: a 1 or a 0 has to physically exist as something measurable before any layer above it can do anything at all. Starting here, at the bottom, means every layer after this one builds on something you've already seen.</p>
          <DataTable
            headers={['Medium', 'How it carries bits']}
            rows={[
              ['Copper (Ethernet cable)', 'Voltage changes over twisted-pair copper - Cat5e/Cat6 cabling, RJ45 connectors.'],
              ['Fiber optic', 'Pulses of light over glass strands - higher bandwidth and distance than copper, immune to electrical interference.'],
              ['Wireless (Wi-Fi)', 'Radio waves over the air, on the 2.4/5/6 GHz bands.'],
            ]}
          />
          <p className="mt-4">The legacy device that lived purely at this layer: a <b>hub</b>. A hub has no intelligence at all - it just electrically repeats every incoming signal out every other port, all the time, regardless of who it's actually meant for. The next section (Layer 2) covers the switch that replaced it, and exactly what a hub was missing.</p>
          <p className="mt-3">Nothing here has a "protocol" in the request/response sense you'll see at every layer above it - Physical is just how the bits get there at all.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(5)} num={6} icon={Cable} title="Layer 2: Data Link">
          <p className="max-w-[760px] text-[16px]">Data Link handles physical addressing and delivery within one local network - getting a frame from one device to the next device on the same wire or radio segment. This is the job switches do.</p>
          <h3 className="mt-5 font-display text-base text-net">MAC addresses & ARP</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">Every network interface has a <b>MAC address</b> burned in - a 48-bit hardware identifier, unrelated to IP. Since a device usually only knows a destination's IP, not its MAC, <b>ARP</b> (Address Resolution Protocol) fills the gap: broadcast "who has this IP?", get a reply with the matching MAC. This session has a full dedicated section on MAC addresses and ARP later on - here's the short version, since a switch's whole job depends on it.</p>
          <h3 className="mt-5.5 font-display text-base text-net">The CAM table</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">A switch isn't just a dumb splitter like the hub from the last section - it <i>learns</i>. Every time a frame arrives, the switch notes which MAC address showed up on which physical port, and stores that mapping in its <Gloss term="CAM table">Content Addressable Memory table - also just called a MAC address table. Finite memory, built by watching traffic go by.</Gloss>. From then on, traffic for that MAC gets sent out only the one correct port, instead of blasted to every device on the network like a hub would.</p>
          <FlowSteps steps={[
            { num: '1', color: 'var(--color-redx)', title: 'A frame arrives on port 3', desc: 'Source MAC AA:BB:...:01, destination MAC CC:DD:...:02.' },
            { num: '2', color: 'var(--color-amberx)', title: 'Switch learns', desc: 'It records: "AA:BB:...:01 lives on port 3" in its CAM table.' },
            { num: '3', color: 'var(--color-bluex)', title: 'Switch checks the destination', desc: 'Is CC:DD:...:02 already in the table? If yes, forward only to that one port.' },
            { num: '4', color: 'var(--color-net)', title: "Unknown destination? Flood it", desc: "If the destination MAC isn't in the table yet, the switch sends the frame out every port except the one it arrived on - just this once, until it learns where that MAC actually lives too." },
          ]} />
          <Lens variant="red" label="Red team lens">
            the CAM table has finite memory. <b>MAC flooding</b> abuses that directly: flood a switch with frames carrying thousands of forged source MAC addresses, and once the table fills up, some switches fail open - falling back to flooding every frame to every port, like a hub. Traffic that should only reach its intended port now reaches the attacker's port too.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(6)} num={7} icon={Route} title="Layer 3: Network">
          <p className="max-w-[760px] text-[16px]">Network is where logical addressing and routing happen - deciding both <i>what address</i> a packet is going to, and <i>which path</i> gets it there across multiple different networks. This is the job routers do.</p>
          <h3 className="mt-5 font-display text-base text-net">IP addressing</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]"><b>IP</b> is the addressing scheme itself - every device gets a logical address so the network knows where to send its traffic. This session has a full deep dive on IPv4's structure and subnetting later on; for now, just know that IP addressing is a Layer 3 job.</p>
          <h3 className="mt-5.5 font-display text-base text-net">Routing</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">A router keeps a <b>routing table</b> - a list of "to reach this network, send it out this direction" rules - and picks the best matching route for every packet. Small networks often just use one manually-configured (<i>static</i>) route to the Internet; larger networks run <i>dynamic</i> routing protocols (like OSPF or BGP) so routers automatically learn and adapt to changes without a human updating every table by hand.</p>
          <h3 className="mt-5.5 font-display text-base text-net">ICMP</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]"><b>ICMP</b> doesn't carry application data at all - it's purely for diagnostics and error reporting between devices.</p>
          <DataTable
            headers={['ICMP message', 'What it means']}
            rows={[
              ['Echo request / reply', 'What ping actually sends and receives - "are you there?"'],
              ['Destination unreachable', 'The packet couldn\'t be delivered - wrong address, blocked, or no route.'],
              ['Time exceeded', 'The packet\'s TTL hit zero before arriving - exactly what traceroute exploits to map a path.'],
              ['Redirect', 'A router telling a sender a better route exists for this destination.'],
            ]}
          />
        </AccordionTask>

        <AccordionTask ref={setRef(7)} num={8} icon={SlidersHorizontal} title="Layer 4: Transport">
          <p className="max-w-[760px] text-[16px]">Transport takes what the application wants to send, breaks it into segments, and gets those segments delivered - either reliably (TCP) or quickly with no guarantees (UDP). It's also the layer that lets one device run many network conversations at once without them getting mixed up.</p>
          <h3 className="mt-5 font-display text-base text-net">Ports: how one IP hosts many conversations</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">A device has one IP address but can run a web server, an SSH daemon, and a mail server at the same time. <b>Ports</b> are what keep those separate - a number from 0–65535 tagged onto the IP address, e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">192.168.1.10:443</code>. Transport reads the port and hands the data to the right application - the full rundown of common ports gets its own section later in this session.</p>
          <h3 className="mt-5.5 font-display text-base text-net">Flow control</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">TCP doesn't just fire data and hope - it uses a <b>sliding window</b>: the sender only sends as much as the receiver has said it can currently handle, then waits for acknowledgment before sending more. That's exactly what stops a fast sender from flooding a slow receiver faster than it can process.</p>
          <p className="mt-4">The two protocols that do this work - TCP and UDP - get a full head-to-head comparison right next.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(8)} num={9} icon={GitCompare} title="TCP vs UDP">
          <p className="max-w-[760px] text-[16px]">Layer 4 - Transport - came down to two protocols a moment ago. Here's the full comparison: almost everything you'll see at this layer is one of these two, and they trade reliability for speed in opposite directions.</p>
          <DataTable
            headers={['', 'TCP', 'UDP']}
            rows={[
              ['Connection', 'Connection-oriented (handshake first)', 'Connectionless - just sends'],
              ['Reliability', 'Guarantees delivery & order, retransmits lost data', 'No guarantees - lost packets stay lost'],
              ['Speed/overhead', 'Slower, more overhead (acks, sequencing)', 'Faster, minimal overhead'],
              ['Header size', '20 bytes (minimum)', '8 bytes'],
              ['Typical uses', 'Web browsing, email, file transfer', 'Video/voice calls, DNS queries, online gaming'],
            ]}
          />
          <p className="mt-4">You can see live TCP connections and which state each one is in - handy for spotting exactly what a machine is actively talking to:</p>
          <Term>
            <Hl>$</Hl> netstat -an <span className="text-muted">(Windows)  -  or  </span><Hl>$</Hl> ss -t <span className="text-muted">(Linux/macOS)</span><br />
            <Hl>Proto</Hl> &nbsp;Local Address &nbsp;&nbsp;&nbsp;&nbsp;Foreign Address &nbsp;&nbsp;&nbsp;State<br />
            TCP &nbsp;&nbsp;&nbsp;192.168.1.42:51322 &nbsp;140.82.121.3:443 &nbsp;ESTABLISHED
          </Term>
          <p className="mt-4">Neither one is "better" - they're suited to different jobs. Losing one video frame in a call and moving on beats pausing the whole call to retransmit it perfectly; losing one byte of a downloaded file is unacceptable. Every <Gloss term="socket"><b>socket</b> = one IP address + one port number, identifying a single endpoint of a specific connection.</Gloss> uses one or the other, never both at once.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(9)} num={10} icon={Link2} title="Layer 5: Session">
          <p className="max-w-[760px] text-[16px]">Session is responsible for opening, maintaining, and cleanly closing a conversation between two devices - keeping track of which packets belong to which ongoing exchange, so unrelated traffic doesn't get mixed up.</p>
          <p className="mt-3 max-w-[760px]">This is the most abstract layer in the whole model, and the one with the fewest protocols you'll recognize by name. A useful way to make it concrete: think of a "logged-in session" on a website - a token or cookie that says "these next several requests all belong to the same ongoing conversation with this one user." That's the Layer 5 idea, even though in modern practice the web implements it up at Layer 7 rather than as a separate protocol of its own.</p>
          <p className="mt-3">A few older protocols that did operate explicitly at this layer: <b>NetBIOS</b> (legacy Windows network sessions), <b>RPC</b> (Remote Procedure Call), and tunneling protocols like <b>PPTP</b>. You won't use these day-to-day - the concept (session continuity) matters far more here than any specific protocol name.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(10)} num={11} icon={Lock} title="Layer 6: Presentation">
          <p className="max-w-[760px] text-[16px]">Presentation makes sure data leaving one application arrives at the other side in a format it can actually use - translating, encrypting, and compressing along the way. It's the layer that answers "do both sides agree on what these bytes mean?"</p>
          <DataTable
            headers={['Job', 'Example']}
            rows={[
              ['Encryption', <><b>TLS</b> (and the older, deprecated <b>SSL</b>) - a handshake agrees on encryption keys, then everything after is encrypted. This is exactly what turns HTTP into HTTPS.</>],
              ['Character encoding', 'UTF-8, ASCII - agreeing on which bytes represent which characters, so text renders correctly instead of turning into garbled symbols.'],
              ['Compression', 'gzip - shrinking data before it travels, then expanding it back on arrival.'],
              ['Format conversion', 'Converting between data formats (e.g. JSON, XML) that different systems expect.'],
            ]}
          />
          <p className="mt-4">In practice, most modern applications handle encoding and compression themselves rather than leaning on a separate presentation step - exactly why this layer feels the least "real" of the seven. TLS is the one piece of it you'll actually see named constantly, everywhere HTTPS shows up.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(11)} num={12} icon={AppWindow} title="Layer 7: Application">
          <p className="max-w-[760px] text-[16px]">This is the layer you and your apps actually touch - the very top of the stack, and the last stop on this walk through it. It defines the format and meaning of a message for one specific job - a web request, an email, a file transfer - not how that message physically gets anywhere. That's every layer below it, which you've now seen in full.</p>
          <DataTable
            headers={['Protocol', 'What it does']}
            rows={[
              ['HTTP', 'Request a resource, get a response back. Plaintext by default.'],
              ['HTTPS', 'The same HTTP request/response, wrapped in TLS encryption.'],
              ['DNS', 'Translates a domain name into the IP address computers actually need.'],
              ['FTP', 'Transfers files between client and server; the original version is plaintext.'],
              ['SMTP', 'How mail servers hand email off to each other (server-to-server, not inbox reading).'],
              ['Telnet', 'The original remote-shell protocol, unencrypted and effectively obsolete.'],
              ['RDP', 'Graphical remote desktop access to Windows machines.'],
              ['SSH', 'Encrypted remote shell and file transfer; the secure replacement for Telnet.'],
              ['DHCP', 'Automatically hands a device its IP address, gateway, and DNS server.'],
            ]}
          />
          <p className="mt-4">A simple example: your browser wants a webpage. At Layer 7, that's just "GET / HTTP/1.1" plus a few headers - a request in a format both your browser and the web server already agree on. Every layer below this one exists purely to get that request there and the response back.</p>
          <Lens variant="red" label="Red team lens">
            this is also the layer where most of what people picture as "hacking" actually happens - SQL injection, XSS, broken authentication - because it's where application logic and user input meet. Out of scope for this networking-focused session, but it's exactly why Layer 7 gets a security-heavy syllabus of its own later in this program.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(12)} num={13} icon={ArrowLeftRight} title="TCP/IP Model & Comparison with OSI">
          <p className="max-w-[760px] text-[16px]">Now that you've walked through all 7 OSI layers individually, here's how the real Internet actually consolidates them. OSI is the teaching model. <b>TCP/IP</b> is the model your OS actually implements - it compresses those 7 layers into 4.</p>
          <DataTable
            headers={['TCP/IP layer', 'Roughly equals OSI layers', 'Examples']}
            rows={[
              ['Application', { mono: true, text: '7, 6, 5' }, { mono: true, text: 'HTTP, DNS, TLS' }],
              ['Transport', { mono: true, text: '4' }, { mono: true, text: 'TCP, UDP' }],
              ['Internet', { mono: true, text: '3' }, { mono: true, text: 'IP, ICMP' }],
              ['Network Access', { mono: true, text: '2, 1' }, { mono: true, text: 'Ethernet, Wi-Fi' }],
            ]}
          />
          <p className="mt-4">You'll see both models referenced constantly in tooling and documentation - Wireshark labels frames by OSI layer, but the actual protocol stack your OS implements is TCP/IP. Knowing both, and how they map to each other, means you're never lost when a tool or a writeup uses one instead of the other.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(13)} num={14} icon={Hash} title="IP Addressing - IPv4 Basics & Structure">
          <p className="max-w-[760px] text-[16px]">Every device on a network needs an address so other devices know where to send data. IPv4 addresses are 32 bits, written as four decimal numbers 0–255 (each one a full byte, called an <Gloss term="octet"><b>octet</b> = one 8-bit byte. Four of them, joined by dots, make up an IPv4 address.</Gloss>) separated by dots - e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">192.168.1.10</code>.</p>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/6/66/IPv4_address_structure_and_writing_systems-en.svg"
            alt="An IPv4 address shown in both dotted-decimal and binary form, broken into its four 8-bit octets"
            caption="IPv4 structure: four 8-bit octets, dotted-decimal vs binary"
            sourceHref="https://commons.wikimedia.org/wiki/File:IPv4_address_structure_and_writing_systems-en.svg"
          />
          <p className="mt-3">An IP address splits into two parts: a <b>network</b> portion (which network you're on) and a <b>host</b> portion (which specific device you are on that network) - a subnet mask is what tells a device where that split happens. Any two devices that share the same network portion can reach each other directly, over a switch, with no router involved at all - that's exactly what makes them part of the same LAN/subnet in the first place.</p>
          <p className="mt-3">One reserved address worth knowing on sight: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">127.0.0.1</code> - the <b>loopback</b> address, always pointing back at the same machine (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">localhost</code>). Running <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ping 127.0.0.1</code> tests your own machine's network stack, not anything on the wire.</p>
          <Term>
            <Hl>$</Hl> ipconfig <span className="text-muted">(Windows)  -  or  </span><Hl>$</Hl> ifconfig / ip a <span className="text-muted">(Linux/macOS)</span><br />
            <Hl>IPv4 Address</Hl>. . . . . . . . . . . : 192.168.1.42<br />
            <Hl>Subnet Mask</Hl> . . . . . . . . . . . : 255.255.255.0<br />
            <Hl>Default Gateway</Hl>. . . . . . . . . : 192.168.1.1
          </Term>
          <p className="mt-4">That <b>Default Gateway</b> line is just the router covered earlier in this session, addressed like any other device. Any device you sit down at, on any network, will have one of these - it's usually the first thing worth checking, on either side of an engagement. The next section digs into exactly how that network/host split works.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(14)} num={15} icon={Binary} title="Deep Dive: Public vs Private IPs & Subnet Basics">
          <p className="max-w-[760px] text-[16px]">Not every IP address is reachable from the open Internet - and that's on purpose. Understanding the public/private split, and how subnetting carves one network into smaller pieces, is what turns "I can read an IP address" into "I can reason about a network."</p>

          <h3 className="mt-5 font-display text-base text-net">Public vs private</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">A <b>public IP</b> is globally unique and routable on the Internet - it's how the outside world reaches you. A <b>private IP</b> only means something inside its own local network; it's never routed on the public Internet at all. Your home router has one public IP facing your ISP, and hands out private IPs to every device behind it.</p>
          <DataTable
            headers={['Private range', 'Typical use']}
            rows={[
              [{ mono: true, text: '10.0.0.0 – 10.255.255.255' }, 'Large corporate networks'],
              [{ mono: true, text: '172.16.0.0 – 172.31.255.255' }, 'Mid-size networks'],
              [{ mono: true, text: '192.168.0.0 – 192.168.255.255' }, 'Home routers, small offices'],
            ]}
          />

          <h3 className="mt-5.5 font-display text-base text-net">Subnet basics</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">A <b>subnet</b> is a smaller network carved out of a larger one, using the subnet mask (or its shorthand, <Gloss term="CIDR notation"><b>CIDR notation</b>: the "/24" after an IP - it just states how many of the 32 bits are the network portion, so a bigger number means a smaller network.</Gloss>, like <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/24</code>) to decide exactly where the network portion ends and the host portion begins. A <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">/24</code> means the first 24 bits are the network - leaving 8 bits, or 256 addresses, for hosts (254 usable, since the first and last are reserved for the network and broadcast addresses).</p>
          <p className="mt-3">Try it below - type any IP and prefix length and see the math worked out live:</p>
          <SubnetCalculator />

          <h3 className="mt-5.5 font-display text-base text-net">Worked example, by hand</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">Take <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">10.20.30.40/26</code>. A /26 mask leaves 6 bits for hosts - 2⁶ = 64 addresses per block, so the network splits into chunks of 64: <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.0-.63</code>, <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.64-.127</code>, and so on. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.40</code> falls in the first chunk:</p>
          <DataTable
            headers={['Value', 'Result']}
            rows={[
              ['Subnet mask', { mono: true, text: '255.255.255.192 (/26)' }],
              ['Network address', { mono: true, text: '10.20.30.0' }],
              ['Broadcast address', { mono: true, text: '10.20.30.63' }],
              ['Usable host range', { mono: true, text: '10.20.30.1 – 10.20.30.62' }],
            ]}
          />
          <p className="mt-4">Subnetting is why an office can split "one big network" into a segment for staff, a separate one for guests, and another for servers - each is its own broadcast domain, which limits both accidental noise and how far an attacker can move if one segment is compromised.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(15)} num={16} icon={IdCard} title="MAC Address & ARP Protocol">
          <p className="max-w-[760px] text-[16px]">An IP address can change (a laptop gets a new one on every network it joins). A <b>MAC address</b> is different: it's burned into the network interface itself - 48 bits, written as six hex pairs like <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">3C:5A:B4:9E:11:02</code>. The first half identifies the manufacturer, the rest is a unique serial number for that specific card.</p>
          <p className="mt-3 max-w-[760px]">IP gets a packet to the right network. MAC is what actually delivers a frame to the right device on the local wire. The problem: a device usually only knows the destination's <i>IP</i> address, not its MAC. That's exactly the gap <b>ARP</b> (Address Resolution Protocol) closes.</p>
          <FlowSteps steps={[
            { num: '1', color: 'var(--color-redx)', title: 'ARP request (broadcast)', desc: '"Who has 192.168.1.1? Tell 192.168.1.42" - sent to every device on the local network at once.' },
            { num: '2', color: 'var(--color-amberx)', title: 'Only the owner responds', desc: 'Every other device ignores it - only the device that actually holds that IP replies.' },
            { num: '3', color: 'var(--color-bluex)', title: 'ARP reply (unicast)', desc: '"192.168.1.1 is at 3C:5A:B4:9E:11:02" - sent directly back to the requester.' },
            { num: '4', color: 'var(--color-net)', title: 'Cached for next time', desc: <>Both sides store the mapping in their <Gloss term="ARP cache">a short-lived local table mapping IP addresses to MAC addresses, so a device doesn't have to re-ask ARP for every single packet.</Gloss> - no need to ask again for a while.</> },
          ]} />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/3/33/ARP-request.png"
            alt="Wireshark capture showing a real ARP request packet"
            caption="A real ARP request, captured in Wireshark"
            sourceHref="https://commons.wikimedia.org/wiki/File:ARP-request.png"
          />
          <p className="mt-4">Every device keeps its own ARP cache, and you can read it directly:</p>
          <Term>
            <Hl>$</Hl> arp -a<br />
            <Hl>192.168.1.1</Hl>. . . . . . . . . . . . . : 3c-5a-b4-9e-11-02 &nbsp;(dynamic)<br />
            <Hl>192.168.1.105</Hl>. . . . . . . . . . . : a4-83-e7-2c-90-1f &nbsp;(dynamic)
          </Term>
          <Lens variant="red" label="Red team lens">
            ARP has zero authentication - any device can claim to own any IP address. <b>ARP spoofing</b> exploits exactly that: send a forged reply claiming your MAC owns the gateway's IP, and the victim's traffic heads straight to you instead - a classic man-in-the-middle setup.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(16)} num={17} icon={Workflow} title="DHCP Process - DORA Explained">
          <p className="max-w-[760px] text-[16px]">Every device you've ever connected to Wi-Fi got its IP address, subnet mask, default gateway, and DNS server automatically - almost nobody types that in by hand anymore. <b>DHCP</b> (Dynamic Host Configuration Protocol) is what makes that automatic, and it always follows the same four-step exchange, remembered by the acronym <b>DORA</b>.</p>
          <FlowSteps steps={[
            { num: '1', color: 'var(--color-redx)', title: 'Discover', desc: "The new device broadcasts: \"I'm here and I need an IP address\" - it doesn't have one yet, so this goes to everyone." },
            { num: '2', color: 'var(--color-amberx)', title: 'Offer', desc: 'The DHCP server (often built into the router) replies with an available IP address and lease terms.' },
            { num: '3', color: 'var(--color-bluex)', title: 'Request', desc: 'The device broadcasts back that it accepts this specific offer - broadcast again, in case more than one server made an offer.' },
            { num: '4', color: 'var(--color-net)', title: 'Acknowledge', desc: <>The server confirms the <Gloss term="lease">the amount of time a device is allowed to keep using that IP address before it has to renew or re-request it.</Gloss> - the device is now configured and ready to use the network.</> },
          ]} />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/5/56/DHCP-ACK.png"
            alt="Wireshark capture showing a DHCP ACK packet, the final step of the DORA process"
            caption="A DHCP ACK packet, captured in Wireshark"
            sourceHref="https://commons.wikimedia.org/wiki/File:DHCP-ACK.png"
          />
          <p className="mt-4">Two extra details worth knowing: if no DHCP server ever responds, most devices fall back to <b>APIPA</b> (Automatic Private IP Addressing) - a self-assigned address in the <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">169.254.0.0/16</code> range. Seeing a <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">169.254.x.x</code> address is a strong sign of "no DHCP reachable," not a normal working configuration. And a lease isn't forever - well before it expires, the device quietly renews it directly with the server, with no need to repeat the full DORA exchange every time.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(17)} num={18} icon={Compass} title="DNS Deep Dive - How Domains Resolve">
          <p className="max-w-[760px] text-[16px]">Nobody memorizes IP addresses - you type <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">google.com</code>, not an IP. <b>DNS</b> (Domain Name System) is the directory that turns domain names into the IP addresses computers actually need, and it runs on port 53.</p>
          <FlowSteps steps={[
            { num: '1', color: 'var(--color-redx)', title: 'Your device asks a recursive resolver', desc: 'Usually run by your ISP or a public option like 1.1.1.1/8.8.8.8 - it does the legwork on your behalf.' },
            { num: '2', color: 'var(--color-amberx)', title: 'Resolver asks a root server', desc: '"Who handles .com?" - root servers know only where the next step is, not the final answer.' },
            { num: '3', color: 'var(--color-bluex)', title: 'Then a TLD server', desc: '"Who handles google.com specifically?" - narrows it down one more level.' },
            { num: '4', color: 'var(--color-net)', title: 'Finally, the authoritative server answers', desc: <>The server that actually owns this domain's records replies with the real IP - the resolver <Gloss term="caches">stores the answer temporarily so it doesn't have to repeat this whole chain for every request.</Gloss> it for next time.</> },
          ]} />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/1/11/Screenshots_of_the_Wireshark_interface%2C_showing_captured_packets_data_-_DNS.png"
            alt="Wireshark capture showing a DNS query and response"
            caption="A DNS query/response pair, captured in Wireshark"
            sourceHref="https://commons.wikimedia.org/wiki/File:Screenshots_of_the_Wireshark_interface,_showing_captured_packets_data_-_DNS.png"
          />
          <h3 className="mt-5 font-display text-base text-net">Common record types</h3>
          <DataTable
            headers={['Record', 'Holds']}
            rows={[
              [{ mono: true, text: 'A' }, 'A domain\'s IPv4 address'],
              [{ mono: true, text: 'AAAA' }, 'A domain\'s IPv6 address'],
              [{ mono: true, text: 'CNAME' }, 'An alias pointing to another domain name'],
              [{ mono: true, text: 'MX' }, 'Which mail server handles email for this domain'],
              [{ mono: true, text: 'TXT' }, 'Arbitrary text - commonly used for SPF/DKIM/domain verification'],
              [{ mono: true, text: 'NS' }, 'Which name servers are authoritative for this domain'],
              [{ mono: true, text: 'SOA' }, 'Administrative info about the zone itself - primary name server, contact, refresh timers'],
              [{ mono: true, text: 'PTR' }, 'Reverse lookup - maps an IP address back to a domain name'],
            ]}
          />
          <p className="mt-4">You can watch this resolution happen yourself from a terminal:</p>
          <Term>
            <Hl>$</Hl> nslookup github.com<br />
            <Hl>Server</Hl>. . . . . . . . . . . . . . . . . : 1.1.1.1<br />
            <Hl>Name</Hl>. . . . . . . . . . . . . . . . . . : github.com<br />
            <Hl>Address</Hl>. . . . . . . . . . . . . . . . : 140.82.121.3
          </Term>
          <Lens variant="red" label="Red team lens">
            <b>DNS enumeration</b> (brute-forcing subdomains, checking record types, attempting a zone transfer) is a staple early recon step - it often reveals internal hostnames, mail infrastructure, or forgotten subdomains never meant to be public.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(18)} num={19} icon={Plug} title="Ports & Common Services">
          <p className="max-w-[760px] text-[16px]">An IP address gets data to the right <i>device</i>. A <b>port</b> gets it to the right <i>service</i> running on that device - a number from 0–65535 tagged onto the address, e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">192.168.1.10:443</code>.</p>
          <DataTable
            headers={['Port', 'Service', "What it's for"]}
            rows={[
              [{ mono: true, text: '21' }, 'FTP', 'File transfer (unencrypted)'],
              [{ mono: true, text: '22' }, 'SSH', 'Encrypted remote shell access'],
              [{ mono: true, text: '23' }, 'Telnet', 'Remote shell access - unencrypted, effectively obsolete'],
              [{ mono: true, text: '25' }, 'SMTP', 'Sending email between mail servers'],
              [{ mono: true, text: '53' }, 'DNS', 'Translates domain names to IP addresses'],
              [{ mono: true, text: '67/68' }, 'DHCP', 'Automatic IP address assignment'],
              [{ mono: true, text: '80' }, 'HTTP', 'Unencrypted web traffic'],
              [{ mono: true, text: '443' }, 'HTTPS', 'Encrypted web traffic (HTTP + TLS)'],
              [{ mono: true, text: '3389' }, 'RDP', 'Graphical remote access to Windows machines'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            port scanning (tools like <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">nmap</code>) is one of the very first active steps in recon - an open port means a service is listening, and every listening service is a potential way in.
          </Lens>
          <p className="mt-4">You'll use this table constantly - recognizing a service from its port number, on sight, is one of those small skills that pays off in every lab from here on. What each of these protocols actually does is covered in the Layer 7 section earlier in this session.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(19)} num={20} icon={Boxes} title="Packet Structure Basics">
          <p className="max-w-[760px] text-[16px]">Every header you've heard mentioned so far - Ethernet, IP, TCP - is really just a fixed set of fields packed in front of the data. You don't need to memorize every bit position, but recognizing the important fields on sight makes tools like Wireshark click immediately - and sets up exactly what the next section, the TCP handshake, is doing with those fields.</p>
          <DataTable
            headers={['Header', 'Key fields']}
            rows={[
              ['Ethernet frame', 'Source MAC, destination MAC, EtherType (what\'s inside - usually IP)'],
              ['IP packet', <>Version, TTL (hop limit), protocol (TCP/UDP/ICMP), source IP, destination IP, <Gloss term="checksum">a computed value the receiver recalculates to detect if the header was corrupted in transit.</Gloss></>],
              ['TCP segment', 'Source port, destination port, sequence number, acknowledgment number, flags (SYN/ACK/FIN/RST), checksum'],
            ]}
          />
          <p className="mt-4">A couple worth knowing by name: <b>TTL</b> (Time To Live) decrements by one at every router hop, and the packet is discarded once it hits zero - it's what stops a misrouted packet from looping the Internet forever, and it's exactly what tools like <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">traceroute</code> exploit to map a path hop-by-hop. <b><Gloss term="MTU">Maximum Transmission Unit - the largest frame size a link allows before it has to be split into multiple pieces (fragmented).</Gloss></b> is the largest frame size a given link allows before data has to be fragmented into more than one piece.</p>
          <p className="mt-3">When data is larger than a link's MTU allows, the IP layer <b>fragments</b> it into multiple packets, each carrying enough header information for the destination to reassemble them in the right order. Fragmentation is also a known evasion trick: some older intrusion detection systems failed to properly reassemble fragmented traffic before inspecting it, letting an attack slip through in pieces.</p>
          <p className="mt-3">This is also exactly what Wireshark is built to show you - every field above, broken out and labelled, for every packet on the wire. Those TCP flags in particular - SYN, ACK, FIN, RST - are the whole story of the next section.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(20)} num={21} icon={Handshake} title="The TCP 3-Way Handshake">
          <p className="max-w-[760px] text-[16px]">Before any actual data moves over TCP, both sides perform a quick three-step exchange - using exactly the SYN/ACK flags from the last section - to agree the connection is really open in both directions. You'll see this in literally every TCP connection you ever capture.</p>
          <FlowSteps steps={[
            { num: '1', color: 'var(--color-redx)', title: 'SYN', desc: <>Client → server: "I'd like to connect - here's my starting <Gloss term="sequence number">a counter each side uses to track exactly which bytes have been sent and received, so out-of-order or missing data can be detected.</Gloss>."</> },
            { num: '2', color: 'var(--color-amberx)', title: 'SYN-ACK', desc: 'Server → client: "Got it, I\'m open too - here\'s my starting sequence number, and an acknowledgment of yours."' },
            { num: '3', color: 'var(--color-bluex)', title: 'ACK', desc: 'Client → server: "Acknowledged - connection is now open both ways." Actual data can start flowing immediately after this.' },
          ]} />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/9/9d/Wireshark_-_TCP.png"
            alt="Wireshark capture showing TCP packets with SYN, SYN-ACK, and ACK flags"
            caption="A TCP handshake, captured in Wireshark"
            sourceHref="https://commons.wikimedia.org/wiki/File:Wireshark_-_TCP.png"
          />
          <Lens variant="red" label="Red team lens">
            a <b>SYN flood</b> abuses this handshake directly - send a flood of SYNs and never complete the third step, and the server piles up half-open connections until it can't accept real ones. A classic, simple denial-of-service.
          </Lens>
          <h3 className="mt-5.5 font-display text-base text-net">Ending a connection: the 4-way close</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px]">Closing is a little more involved than opening, because each side shuts down its own direction independently - one side might still have data left to send after the other is already done. That's a FIN/ACK pair from each side (four packets total), rather than the three-packet open.</p>
        </AccordionTask>

        <AccordionTask ref={setRef(21)} num={22} icon={Package} title="Packet Flow - How Data Moves Between Devices">
          <p className="max-w-[760px] text-[16px]">When you send data, it doesn't travel as one lump - it's broken down and wrapped in headers as it moves down the stack, then unwrapped in reverse at the other end. This is called <b>encapsulation</b>.</p>
          <EncapNest
            layers={[
              { label: 'ETHERNET FRAME', color: '#5FA8F5' },
              { label: 'IP PACKET', color: '#6C6FF5' },
              { label: 'TCP SEGMENT', color: '#E3A340' },
            ]}
            dataLabel="DATA"
            dataColor="#F0555F"
            dataContent="your actual request"
          />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/1/16/UDP_IP_Ethernet.jpg"
            alt="Diagram of application data encapsulated inside a UDP segment, then an IP packet, then an Ethernet frame"
            caption="Encapsulation: data wrapped in UDP, then IP, then an Ethernet frame"
            sourceHref="https://commons.wikimedia.org/wiki/File:UDP_IP_Ethernet.jpg"
          />
          <p className="mt-4.5">Walk through a real example - loading a webpage, now that every piece has a name:</p>
          <ul className="mt-3.5 ml-5 list-none space-y-1.75 text-[15px]">
            <li><b>1. DNS lookup</b> - your device asks "what's the IP for this domain?" and gets an answer.</li>
            <li><b>2. TCP handshake</b> - your device and the server agree to open a connection (SYN, SYN-ACK, ACK).</li>
            <li><b>3. HTTP request</b> - your browser asks for the actual page over that connection.</li>
            <li><b>4. Packets travel</b> - encapsulated as above, hopping through switches and routers toward the server.</li>
            <li><b>5. Decapsulation</b> - the server strips each header in reverse and hands the raw request to its web application.</li>
          </ul>
          <p className="mt-4">Every tool you'll use going forward - Wireshark, nmap, Burp Suite - is really just a different window into this same flow. Understanding it once means every one of those tools makes sense immediately.</p>
          <Card className="mt-5">
            <h3 className="flex items-center gap-2 font-display text-base text-net"><ExternalLink aria-hidden="true" className="h-4 w-4" /> Further Practice (external, optional)</h3>
            <p className="mt-1.5 text-sm text-muted">Real, self-paced rooms/wargames if you want to go beyond this session - not required, not graded, just genuinely useful:</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li>
                <a href="https://tryhackme.com/room/whatisnetworking" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">TryHackMe - What is Networking?</a>
                <span className="text-muted"> - a beginner-friendly intro covering the same ground as this session.</span>
              </li>
              <li>
                <a href="https://tryhackme.com/room/introtonetworking" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">TryHackMe - Intro to Networking</a>
                <span className="text-muted"> - goes a little further, with hands-on tasks.</span>
              </li>
              <li>
                <a href="https://overthewire.org/wargames/bandit/" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">OverTheWire - Bandit wargame</a>
                <span className="text-muted"> - Level 0 connects with <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">ssh bandit0@bandit.labs.overthewire.org -p 2220</code>, a first taste of SSH-based challenges.</span>
              </li>
            </ul>
          </Card>
        </AccordionTask>
        </div>
      </div>

      <DoneCard
        summary="You now know what networks are, LAN/WAN/Internet, the OSI model, the three core network devices, all 7 OSI layers individually built bottom-up (Physical through Application - including CAM tables and MAC flooding at Layer 2, and routing/ICMP at Layer 3), TCP vs UDP, the TCP/IP model, IPv4 addressing and subnetting, DHCP's DORA process, how DNS resolves domains, ports & services, packet structure, the 3-way handshake, and how packets actually flow between them."
        footer="CyberLabs · Session 01 · Introduction to Networking · built for Pentester & SOC tracks"
        nextHref="/labs/session-1"
        nextLabel="Test your knowledge - Labs →"
      />
    </Layout>
  )
}

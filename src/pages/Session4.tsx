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
import FigureImage from '@/components/content/FigureImage'
import SessionNotes from '@/components/content/SessionNotes'
import SessionAnnouncement from '@/components/content/SessionAnnouncement'
import DoneCard from '@/components/content/DoneCard'
import SessionUnavailable from '@/components/content/SessionUnavailable'
import PageLoader from '@/components/layout/PageLoader'
import { useAccordionRefs } from '@/hooks/useAccordionRefs'
import { useSessionVisibility } from '@/hooks/useSessionVisibility'
import { useAuth } from '@/contexts/AuthContext'
import {
  Info, ExternalLink,
  Crosshair, Eye, Network, Share2, Layers, Globe,
  Activity, Terminal, Database, Fingerprint, AlertTriangle,
  ClipboardList, TrendingUp,
} from 'lucide-react'

const TOC = [
  { num: 1, title: 'Recon in the Pentest Lifecycle & Rules of Engagement' },
  { num: 2, title: 'Passive vs Active Reconnaissance' },
  { num: 3, title: 'DNS Reconnaissance: Records, Recursion & dnsrecon' },
  { num: 4, title: 'Zone Transfers: the AXFR Misconfiguration' },
  { num: 5, title: 'Subdomain Discovery & Brute-Forcing' },
  { num: 6, title: 'Reverse Lookups & Network Ranges' },
  { num: 7, title: 'Network Discovery: Finding Live Hosts' },
  { num: 8, title: 'Port Scanning Fundamentals with Nmap' },
  { num: 9, title: 'Service Enumeration: SMB, FTP, HTTP & DNS' },
  { num: 10, title: 'Banner Grabbing & Version Fingerprinting' },
  { num: 11, title: 'Identifying Misconfigurations - a Defensive Lens' },
  { num: 12, title: 'Writing a Professional Recon Report' },
  { num: 13, title: 'Real-World Scenarios & Consolidated Recommendations' },
]

export default function Session4() {
  const { setRef, expandAll, collapseAll, jumpTo, openedIndices } = useAccordionRefs(TOC.length)
  const { isVisible, loading: visibilityLoading } = useSessionVisibility()
  const { role } = useAuth()
  const [searchParams] = useSearchParams()
  const jumpedRef = useRef(false)

  useEffect(() => {
    if (jumpedRef.current || visibilityLoading) return
    const jump = searchParams.get('jump')
    if (!jump) return
    const idx = TOC.findIndex((item) => String(item.num) === jump)
    if (idx === -1) return
    jumpedRef.current = true
    jumpTo(idx)
  }, [visibilityLoading, searchParams, jumpTo])

  if (visibilityLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  if (!isVisible('session-4') && role !== 'admin' && role !== 'super_admin') {
    return <SessionUnavailable sessionLabel="Session 04 · Network Reconnaissance & Enumeration" />
  }

  return (
    <Layout sessionLabel="Session 04 · Network Reconnaissance & Enumeration">
      <SessionHero
        eyebrow="# Session 04"
        title="Network Reconnaissance,"
        accent="Scanning & Enumeration"
        sub="Before any exploit runs, someone has to build the map. This session is the practical heart of the kill chain - DNS reconnaissance, live-host discovery, port scanning, service enumeration, and banner grabbing, all against a real, isolated target."
        meta={[{ value: String(TOC.length), label: 'topics' }, { label: '~55 min read' }, { label: 'Track: Pentester & Red Team' }]}
      />
      <SessionAnnouncement sessionId="session-4" />

      <div className="mx-auto mt-5 max-w-[1320px] px-5.5">
        <div className="flex flex-wrap items-start gap-3 rounded-xl border border-greenx/35 bg-greenx/6 p-4">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-greenx" />
          <div className="text-sm">
            <b className="font-display text-greenx">Before you start</b>
            <p className="mt-0.5 text-muted">
              Builds on Session 01's networking foundations - ports, DNS, and IP addressing all come back here, now
              pointed at real reconnaissance tools. Every example in this session targets either a purpose-built legal
              practice domain (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">.test</code>, a
              TLD reserved by IANA specifically so it can never resolve to a real organization) or an intentionally
              vulnerable public training target - never a live company. That's not a stylistic choice: running these
              same commands against a domain you don't have written authorization to test is a crime in most
              jurisdictions, full stop. The lab at the end gives you a real, isolated target with a real IP to scan
              hands-on, legally, inside your own sandbox - plus a real, live internet target (zonetransfer.me) for a
              handful of DNS-only tasks, one of the few domains on the internet explicitly kept public for exactly
              this kind of practice.
            </p>
          </div>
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
          <SessionNotes sessionId="session-4" />
        </aside>

        <div className="order-1 min-w-0 max-w-[1020px] flex-1 lg:order-2">
        <AccordionToolbar onExpandAll={expandAll} onCollapseAll={collapseAll} />
        <div className="lg:hidden">
          <SessionToc items={TOC} onJump={jumpTo} />
        </div>

        <AccordionTask ref={setRef(0)} num={1} icon={Crosshair} title="Recon in the Pentest Lifecycle & Rules of Engagement" defaultOpen>
          <p className="max-w-[760px] text-[16px]">
            <b>Reconnaissance</b> is the systematic gathering of information about a target before any attempt to interact with
            or exploit it. It defines the attack surface and shapes every decision that follows - which hosts matter, which
            services are worth a closer look, and which findings are even worth chasing. New students consistently rush toward
            exploitation; experienced testers spend most of their engagement time right here, because a report's quality is
            decided by the quality of its recon, not the cleverness of its exploit.
          </p>
          <DataTable
            headers={['#', 'Phase', 'What happens']}
            rows={[
              [{ mono: true, text: '1' }, 'Reconnaissance', 'You are here - map the target, passive first, before touching anything'],
              [{ mono: true, text: '2' }, 'Scanning & Enumeration', "This session's second half - live hosts, open ports, service versions"],
              [{ mono: true, text: '3' }, 'Exploitation', 'Turning a validated finding into a proof-of-concept - Session 05 territory'],
              [{ mono: true, text: '4' }, 'Post-Exploitation', 'What you do once you have access - out of scope here'],
              [{ mono: true, text: '5' }, 'Reporting', 'The deliverable a client actually pays for - covered in section 12'],
            ]}
          />
          <p className="mt-3.5 max-w-[760px]">
            Real published frameworks go into far more granular detail than the 5-phase version above - the Unified Kill
            Chain below breaks the same idea into 18 sequential stages, from initial reconnaissance all the way through
            to acting on the attacker's objectives.
          </p>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/c/c2/The_Unified_Kill_Chain.png"
            alt="The Unified Kill Chain diagram showing 18 sequential phases of an advanced cyberattack, grouped into Initial Foothold, Network Propagation, and Action on Objectives"
            caption="The Unified Kill Chain - 18 attack phases"
            sourceHref="https://commons.wikimedia.org/wiki/File:The_Unified_Kill_Chain.png"
          />
          <Lens variant="red" label="Red team lens">
            None of this session is optional groundwork to skip through. <b>Authorized lab targets only, never live systems
            without a signed, written scope</b> - that boundary is stated up front because every tool below is genuinely
            capable of causing harm (crashed services, tripped alarms, legal exposure) the moment it's pointed somewhere you
            weren't explicitly told you could point it. Recon feeds discovery, discovery feeds scanning, scanning feeds
            enumeration - the end goal of this session is being able to take one authorized target IP and produce a
            structured findings report, which is exactly what the lab at the end asks you to do.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(1)} num={2} icon={Eye} title="Passive vs Active Reconnaissance">
          <p className="max-w-[760px] text-[16px]">
            Every recon technique in this session falls into one of two categories, and knowing which one you're using - and
            when to move from one to the other - is one of the most important judgment calls in a real engagement.
          </p>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">Passive recon</h3>
              <p className="mt-1.5 text-sm text-muted">Public or third-party information only - no direct contact with the target at all. Minimal detection risk, because the target never sees your traffic.</p>
              <p className="mt-1.5 text-sm text-muted"><b>Examples:</b> WHOIS, public DNS records, certificate transparency logs.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">Active recon</h3>
              <p className="mt-1.5 text-sm text-muted">Direct interaction with the target - sending packets, opening connections, requesting pages. Richer, more precise data, but higher visibility: this traffic can be logged, and can trip an IDS/IPS.</p>
              <p className="mt-1.5 text-sm text-muted"><b>Examples:</b> ping sweeps, Nmap scans, banner grabbing, zone transfers.</p>
            </Card>
          </div>
          <Term>
            Detection risk:&nbsp;&nbsp;<Hl>LOW</Hl> ── WHOIS / public DNS records ─────────────── Nmap / banner grab / zone transfer ── <Hl>HIGH</Hl>
          </Term>
          <Lens variant="blue" label="Manual vs automated">
            Think of passive recon as sitting in a coffee shop with a browser open - the target never knows you exist. Active
            recon means touching the wire: it generates logs, and a well-tuned IDS/IPS can flag it in real time. Real
            engagements start passive and only escalate to active within the scope both sides already agreed on - never the
            other way around, and never past the boundary the client signed off on.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(2)} num={3} icon={Network} title="DNS Reconnaissance: Records, Recursion & dnsrecon">
          <p className="max-w-[760px] text-[16px]">
            DNS is almost always the first active-ish (but still low-risk) step in network intelligence - it reveals
            nameservers, mail infrastructure, and every record type a domain publishes, all from a service that's meant to be
            queried by strangers.
          </p>
          <DataTable
            headers={['Command', 'What it does']}
            rows={[
              [{ mono: true, text: 'dig +noall +answer example-corp.test NS' }, "List the domain's authoritative nameservers"],
              [{ mono: true, text: 'dig +noall +answer example-corp.test A' }, 'Resolve the domain to its IPv4 address(es)'],
              [{ mono: true, text: 'dig +noall +answer example-corp.test MX' }, 'List mail exchange servers'],
              [{ mono: true, text: 'dig +noall +answer example-corp.test ANY' }, 'Request every record type at once (many resolvers now ignore this)'],
              [{ mono: true, text: 'dig +noall +answer @ns1.example-corp.test example-corp.test ANY' }, 'Query one specific nameserver directly, instead of your default resolver'],
              [{ mono: true, text: 'dig +noall +answer +norecurse example-corp.test A' }, "Ask a nameserver to answer only from what it holds itself - see below"],
              [{ mono: true, text: 'dnsrecon -d example-corp.test' }, 'Automated DNS enumeration - runs the common record lookups in one pass'],
              [{ mono: true, text: 'dnsrecon -d example-corp.test -n "8.8.8.8,8.8.4.4"' }, 'Same, but querying specific resolvers instead of the system default'],
            ]}
          />
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/0/0f/DiG_9.18.1_screenshot.png"
            alt="Terminal screenshot of the dig DNS lookup utility showing a query and its answer section"
            caption="dig, the DNS lookup utility, in action"
            sourceHref="https://commons.wikimedia.org/wiki/File:DiG_9.18.1_screenshot.png"
          />
          <Lens variant="blue" label="Manual vs automated">
            <b>Recursive vs non-recursive:</b> a normal query lets your resolver chase the full resolution chain on your
            behalf. Adding <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">+norecurse</code> instead
            asks one specific nameserver to answer only from its own cache or authoritative data - useful for confirming
            exactly which records a given server actually holds, rather than whatever the resolution chain eventually
            produced.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(3)} num={4} icon={Share2} title="Zone Transfers: the AXFR Misconfiguration">
          <p className="max-w-[760px] text-[16px]">
            A <b>zone transfer (AXFR)</b> is meant to replicate an entire DNS zone from a primary nameserver to its
            secondaries - every record in the zone, in one response. It should only ever succeed between a domain's own
            trusted servers. When a nameserver is misconfigured to allow AXFR from anyone, it hands a stranger the domain's
            complete internal DNS map in a single query - often the single richest recon finding available on a target.
          </p>
          <Term>
            <Hl>$</Hl> dig example-corp.test NS <span className="text-muted"># find the nameservers first</span><br />
            <Hl>$</Hl> dig @ns1.example-corp.test example-corp.test AXFR<br />
            <span className="text-muted">; Transfer failed. (most nameservers correctly refuse this)</span><br />
            <br />
            <span className="text-muted"># zonetransfer.me is a real, legal, intentionally-vulnerable domain built for exactly this practice:</span><br />
            <Hl>$</Hl> dig zonetransfer.me NS<br />
            <Hl>$</Hl> dig @nsztm1.digi.ninja zonetransfer.me AXFR<br />
            zonetransfer.me.&nbsp;&nbsp;&nbsp;7200&nbsp;&nbsp;IN&nbsp;&nbsp;A&nbsp;&nbsp;5.196.105.14<br />
            www.zonetransfer.me.&nbsp;7200&nbsp;&nbsp;IN&nbsp;&nbsp;A&nbsp;&nbsp;5.196.105.14<br />
            internal.zonetransfer.me. 7200 IN A 192.168.1.1<br />
            <span className="text-muted">↳ internal hostnames and private IP ranges, leaked in one unauthenticated query</span>
          </Term>
          <p className="mt-3.5 max-w-[760px]">
            Try every nameserver a domain publishes, not just the first one - it's common for one secondary to be
            misconfigured while the primary correctly refuses. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">dnsrecon -d &lt;target&gt; -t axfr</code> automates checking all of them in one pass.
          </p>
          <Lens variant="blue" label="Manual vs automated">
            <b>Defensive fix:</b> restrict zone transfers to an explicit allow-list of known secondary nameserver IPs
            (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">allow-transfer</code> in BIND) - never
            leave AXFR open to the world. It costs nothing to lock down and there is no legitimate reason for a random
            client to need it.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(4)} num={5} icon={Layers} title="Subdomain Discovery & Brute-Forcing">
          <p className="max-w-[760px] text-[16px]">
            Most organizations run far more subdomains than their main site suggests - forgotten dev/staging environments,
            internal tools accidentally exposed, old marketing microsites. Each one is a fresh piece of attack surface.
          </p>
          <DataTable
            headers={['Method', 'Command / approach']}
            rows={[
              ['Certificate transparency', 'crt.sh, or a subdomain-lookup site - certificates leak every hostname they were ever issued for'],
              ['Recon-ng module', { mono: true, text: 'use recon/domains-hosts/bing_domain_web' }],
              ['Brute force (wordlist)', { mono: true, text: 'dnsrecon -t brt -d example-corp.test -D /usr/share/dnsrecon/namelist.txt' }],
              ['Brute force (Recon-ng)', { mono: true, text: 'use recon/domains-hosts/brute_hosts' }],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">Recon-ng, interactively</h3>
          <Term>
            <Hl>[recon-ng]</Hl> show modules<br />
            <Hl>[recon-ng]</Hl> use recon/domains-hosts/brute_hosts<br />
            <Hl>[recon-ng][brute_hosts]</Hl> show info<br />
            <Hl>[recon-ng][brute_hosts]</Hl> set source example-corp.test<br />
            <Hl>[recon-ng][brute_hosts]</Hl> run<br />
            <Hl>[recon-ng][brute_hosts]</Hl> show hosts<br />
            <Hl>[recon-ng][brute_hosts]</Hl> back<br />
            <Hl>[recon-ng]</Hl> use recon/hosts-hosts/resolve <span className="text-muted"># resolve every found name to an IP</span><br />
            <Hl>[recon-ng]</Hl> use reporting/list <span className="text-muted"># export the workspace's findings</span>
          </Term>
          <Lens variant="red" label="Red team lens">
            A dev or staging subdomain (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">dev.</code>,
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">staging.</code>,
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">test.</code>) is consistently one of the
            highest-value finds in this whole session - these environments are built for convenience, not security, and
            routinely ship with default credentials, verbose error pages, or debug endpoints long after production was
            locked down properly.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(5)} num={6} icon={Globe} title="Reverse Lookups & Network Ranges">
          <p className="max-w-[760px] text-[16px]">
            Once you have some IPs, the direction reverses - working backward from an address to whatever else lives on
            its network, and confirming exactly whose infrastructure you're actually looking at.
          </p>
          <DataTable
            headers={['Command / tool', 'What it reveals']}
            rows={[
              [{ mono: true, text: 'dig -x <ip>' }, "Reverse PTR lookup - the hostname registered to an IP"],
              [{ mono: true, text: 'dnsrecon -r 203.0.113.0-203.0.113.255' }, 'Reverse-resolve every address in an IP range or CIDR block'],
              ['whois.domaintools.com', 'Web-based WHOIS and reverse-IP/domain lookups'],
              [{ mono: true, text: 'curl ipinfo.io/<ip>' }, "An IP's approximate geolocation, ASN, and hosting provider"],
            ]}
          />
          <Term>
            <Hl>$</Hl> curl ipinfo.io/203.0.113.10<br />
            {'{'}<br />
            &nbsp;&nbsp;"ip": "203.0.113.10",<br />
            &nbsp;&nbsp;"org": "AS64500 Example Hosting Ltd",<br />
            &nbsp;&nbsp;"country": "US"<br />
            {'}'}
          </Term>
          <Lens variant="red" label="Red team lens">
            The ASN and hosting-provider fields matter more than they look: they tell you whether a target IP sits inside
            the client's own infrastructure or a third-party cloud provider - a critical distinction for scope, since your
            written authorization almost never covers the cloud provider's own infrastructure, only the client's assets
            running on it.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(6)} num={7} icon={Activity} title="Network Discovery: Finding Live Hosts">
          <p className="max-w-[760px] text-[16px]">
            This is the pivot point of the session - from here on, everything is <b>active</b> recon against a specific,
            in-scope network range. The first question on any new subnet: which hosts are actually alive?
          </p>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">ICMP discovery</h3>
              <p className="mt-1.5 text-sm text-muted">A ping sweep - simple and fast, but many hosts and firewalls silently drop ICMP echo requests, so a "no response" doesn't reliably mean "no host."</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">ARP discovery</h3>
              <p className="mt-1.5 text-sm text-muted">A layer-2 sweep - far more reliable on your local LAN, since every device must answer ARP to communicate at all, regardless of any firewall rule.</p>
            </Card>
          </div>
          <Term>
            <Hl>$</Hl> nmap -sn 10.10.10.0/24<br />
            10.10.10.1&nbsp;&nbsp;(gateway)<br />
            10.10.10.5&nbsp;&nbsp;<span className="text-greenx">LIVE</span><br />
            10.10.10.12&nbsp;<span className="text-greenx">LIVE</span><br />
            10.10.10.20&nbsp;<span className="text-muted">no response</span><br />
            10.10.10.34&nbsp;<span className="text-greenx">LIVE</span><br />
            10.10.10.55&nbsp;<span className="text-muted">no response</span><br />
            10.10.10.77&nbsp;<span className="text-greenx">LIVE</span><br />
            10.10.10.88&nbsp;<span className="text-muted">no response</span><br />
            10.10.10.101&nbsp;<span className="text-greenx">LIVE</span><br />
            <br />
            <span className="text-muted">↳ 5 live hosts identified - proceed to port scanning each one individually</span>
          </Term>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/f/f9/Subnet_diagram.svg"
            alt="Diagram illustrating how subnetting divides a larger IP address range into smaller subnetworks"
            caption="Subnetting: the address space a discovery sweep actually walks"
            sourceHref="https://commons.wikimedia.org/wiki/File:Subnet_diagram.svg"
          />
          <Lens variant="red" label="Red team lens">
            "No response" is a lead, not a conclusion - a host with ICMP disabled and no other visible service can still be
            very much alive. Cross-check a quiet address with a targeted port scan before writing it off the host
            inventory entirely.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(7)} num={8} icon={Terminal} title="Port Scanning Fundamentals with Nmap">
          <p className="max-w-[760px] text-[16px]">
            Once you know a host is alive, the next question is what's actually running on it. Nmap is the industry-standard
            tool for this, and understanding scan types and port states is what turns its output into something you can act on.
          </p>
          <DataTable
            headers={['Scan type', 'How it works']}
            rows={[
              ['TCP Connect (-sT)', 'Completes the full 3-way handshake - reliable, works without elevated privileges, but the most detectable'],
              ['TCP SYN (-sS)', 'Sends only a SYN, never completes the handshake - faster and quieter, needs raw-socket privileges'],
              ['UDP (-sU)', 'Slower and less reliable than TCP - the protocol behind DNS, SNMP, and DHCP, so worth checking despite the cost'],
            ]}
          />
          <DataTable
            headers={['Port state', 'Meaning']}
            rows={[
              ['OPEN', 'Something is actively listening and accepting connections'],
              ['CLOSED', 'Reachable, but nothing is listening - the host responded, just not on this port'],
              ['FILTERED', "A firewall or ACL is blocking the probe - nmap can't tell if anything's even there"],
            ]}
          />
          <Term>
            <Hl>$</Hl> nmap -sV -T4 10.10.10.34<br />
            PORT&nbsp;&nbsp;&nbsp;&nbsp;STATE&nbsp;&nbsp;SERVICE&nbsp;&nbsp;VERSION<br />
            21/tcp&nbsp;&nbsp;&nbsp;open&nbsp;&nbsp;&nbsp;ftp&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;vsftpd 3.0.3<br />
            22/tcp&nbsp;&nbsp;&nbsp;open&nbsp;&nbsp;&nbsp;ssh&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;OpenSSH 8.2p1<br />
            80/tcp&nbsp;&nbsp;&nbsp;open&nbsp;&nbsp;&nbsp;http&nbsp;&nbsp;&nbsp;&nbsp;Apache 2.4.41<br />
            139/tcp&nbsp;&nbsp;open&nbsp;&nbsp;&nbsp;smb&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Samba 4.11.6<br />
            445/tcp&nbsp;&nbsp;open&nbsp;&nbsp;&nbsp;smb&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Samba 4.11.6<br />
            3306/tcp&nbsp;closed&nbsp;mysql
          </Term>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Nmap_screenshot%281%29.png"
            alt="Terminal screenshot of Nmap running a service-detection scan, listing ports as open, filtered, or closed"
            caption="Nmap, run from a terminal - open, filtered, and closed ports side by side"
            sourceHref="https://commons.wikimedia.org/wiki/File:Nmap_screenshot(1).png"
          />
          <Lens variant="blue" label="Manual vs automated">
            This exact output - FTP, SSH, HTTP, and SMB open, MySQL closed - is the profile you'll reproduce yourself
            against the real target IP in this session's lab. Recognize it now; you'll be enumerating each of these
            services by hand in the sections right after this one.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(8)} num={9} icon={Database} title="Service Enumeration: SMB, FTP, HTTP & DNS">
          <p className="max-w-[760px] text-[16px]">
            An open port is a lead. <b>Enumeration</b> is the step that turns it into concrete intelligence - the goal is to
            map the attack surface in detail, not just list which ports respond.
          </p>
          <DataTable
            headers={['Service', 'Port', 'What to enumerate']}
            rows={[
              ['SMB', { mono: true, text: '139 / 445' }, 'Shares, user/group lists, OS version, whether null (unauthenticated) sessions are allowed'],
              ['FTP', { mono: true, text: '21' }, 'Anonymous login, directory listings, the exact server banner'],
              ['HTTP/HTTPS', { mono: true, text: '80 / 443' }, 'Directory structure, response headers, underlying tech stack, robots.txt'],
              ['DNS', { mono: true, text: '53' }, 'Record types, zone transfer exposure, subdomains (ties back to sections 3-5)'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Enumerate every open port before moving on to the next host, even ones that look boring at first glance - a
            "just FTP" finding with anonymous login enabled has, in real engagements, turned out to hold an entire
            unprotected backup archive.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(9)} num={10} icon={Fingerprint} title="Banner Grabbing & Version Fingerprinting">
          <p className="max-w-[760px] text-[16px]">
            A <b>banner</b> is the metadata a service announces the moment you connect to it - almost always including the
            exact product name and version. That version string is often the fastest way to tell an outdated service from a
            current one, which is exactly why it matters this much.
          </p>
          <Term>
            <Hl>$</Hl> nc 10.10.10.34 21<br />
            220 (vsFTPd 3.0.3)<br />
            <br />
            <Hl>$</Hl> nc 10.10.10.34 22<br />
            SSH-2.0-OpenSSH_8.2p1 Ubuntu<br />
            <br />
            <Hl>$</Hl> curl -I http://10.10.10.34<br />
            Server: Apache/2.4.41 (Ubuntu)<br />
            X-Powered-By: PHP/7.4.3
          </Term>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/1/13/Netcat.png"
            alt="Terminal screenshot of netcat sending a raw HTTP request and receiving back a Server header and other response headers"
            caption="netcat, doing exactly what a banner grab needs - a raw connection, nothing more"
            sourceHref="https://commons.wikimedia.org/wiki/File:Netcat.png"
          />
          <Lens variant="blue" label="Manual vs automated">
            This cuts both ways, and both readings matter for this cohort: <b>testers</b> use banners to zero in on
            outdated, known-weak versions fast. <b>Defenders</b> should suppress or generalize banners specifically to slow
            that process down - it doesn't fix an underlying issue, but it removes the free, unauthenticated version
            disclosure that makes finding one effortless.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(10)} num={11} icon={AlertTriangle} title="Identifying Misconfigurations - a Defensive Lens">
          <p className="max-w-[760px] text-[16px]">
            Most of what a recon pass surfaces isn't a flashy zero-day - it's an ordinary setting someone never locked down.
            Every item below is presented as both a finding <i>and</i> its remediation, on purpose: understanding the fix is
            the point, not just spotting the problem.
          </p>
          <DataTable
            headers={['Misconfiguration', 'Why it matters', 'Fix']}
            rows={[
              ['Anonymous FTP', 'No password required - anyone can log in and browse/download', 'Disable anonymous login unless there is a specific, deliberate reason for it'],
              ['Exposed / null-session SMB shares', 'World-readable shares, or shares reachable with no credentials at all', 'Require authentication on every share; audit share ACLs regularly'],
              ['Default credentials', 'admin/admin, vendor-shipped defaults never changed', 'Force a credential change on first login; audit for defaults on every new deployment'],
              ['Directory listing enabled', 'No index page means the web server lists every file in a directory instead', 'Disable directory indexing (Options -Indexes in Apache) on every vhost'],
              ['Open zone transfers', 'Any nameserver handing over the full zone to any requester', 'Restrict AXFR to an explicit allow-list of trusted secondary nameservers'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Frame every one of these as "here is the weakness, here is why it matters, here is the fix" in your own notes
            as you go - that habit is what turns a scan result into something a report reader (who is very often not a
            technical person) can actually act on.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(11)} num={12} icon={ClipboardList} title="Writing a Professional Recon Report">
          <p className="max-w-[760px] text-[16px]">
            Everything above is worthless to a client if it isn't written down clearly. A real engagement's deliverable is
            the report, not the terminal history - use this seven-section structure for every recon engagement, including
            this session's own lab.
          </p>
          <DataTable
            headers={['#', 'Section', 'Contents']}
            rows={[
              [{ mono: true, text: '1' }, 'Target Information', 'Scope, IP range/domains, and the engagement window'],
              [{ mono: true, text: '2' }, 'Reconnaissance Results', 'A summary of the passive-recon phase - DNS, WHOIS, subdomains'],
              [{ mono: true, text: '3' }, 'Hosts Identified', 'Every live IP found during network discovery'],
              [{ mono: true, text: '4' }, 'Open Ports', 'A per-host table of port and state'],
              [{ mono: true, text: '5' }, 'Services Discovered', 'Service, version, and the evidence (banner/command output) behind it'],
              [{ mono: true, text: '6' }, 'Potential Misconfigurations', 'Framed defensively - finding plus why it matters'],
              [{ mono: true, text: '7' }, 'Recommendations', 'Prioritized, concrete, actionable remediation - not just "patch everything"'],
            ]}
          />
          <Lens variant="blue" label="Manual vs automated">
            Evidence means commands plus their actual output (or a screenshot), every time - "I found an old Apache
            version" is an assertion; <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">curl -I</code>'s
            literal output showing <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">Server: Apache/2.4.41</code>{' '}
            is evidence. A client - or an instructor grading a lab report - should never have to take your word for a
            finding.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(12)} num={13} icon={TrendingUp} title="Real-World Scenarios & Consolidated Recommendations">
          <p className="max-w-[760px] text-[16px]">
            Three composite scenarios - built from patterns that show up repeatedly in real engagements, not any single named
            incident - showing how the pieces of this session chain together in practice.
          </p>
          <Card>
            <h3 className="font-display text-base text-net">Scenario A - The Forgotten Subdomain</h3>
            <p className="mt-1.5 text-sm text-muted">
              Certificate-transparency lookup during subdomain discovery (section 5) surfaces{' '}
              <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">staging-crm.example-corp.test</code> -
              nobody remembered it existed. It's running a two-year-old CRM build with its default admin password never
              rotated. <b>Lesson:</b> a "throwaway" environment is still attack surface; certificate transparency logs
              remember what teams forget.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-base text-net">Scenario B - The Zone Transfer That Should Never Have Worked</h3>
            <p className="mt-1.5 text-sm text-muted">
              A secondary nameserver, added years ago and never revisited, still allows AXFR from any IP (section 4). One
              query leaks the internal hostname scheme for an entire private network segment - information the primary
              nameserver correctly refuses to hand out. <b>Lesson:</b> a security control is only as strong as its least
              maintained instance.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-base text-net">Scenario C - The Share Nobody Remembered</h3>
            <p className="mt-1.5 text-sm text-muted">
              Routine SMB enumeration (section 9) turns up a guest-accessible share on a file server, set up years ago for
              a project that's long since wrapped. It still holds a plaintext notes file with a service-account password
              in it. <b>Lesson:</b> misconfigurations don't expire on their own - something has to actually go back and
              re-audit access on old, forgotten shares.
            </p>
          </Card>

          <h3 className="mt-6 font-display text-base text-net">Consolidated recommendations</h3>
          <p className="mt-1.5 max-w-[760px] text-[15px] text-muted">Every suggestion from this session, gathered in one place - split by which side of the engagement it's for.</p>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Card>
              <h3 className="font-display text-base text-net">For testers</h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm text-muted">
                <li>Get written, scoped authorization before any active technique - no exceptions, no "just a quick look."</li>
                <li>Always start passive, escalate to active deliberately, and stay inside the agreed scope the whole time.</li>
                <li>Rate-limit scans against production-adjacent targets - a crashed service is a real-world incident, not a clever finding.</li>
                <li>Cross-validate a finding with a second tool or method before it goes in a report - one tool's false positive shouldn't become a client's action item.</li>
                <li>Document every command with its literal output as you go - reconstructing evidence afterward from memory is unreliable and unprofessional.</li>
                <li>Enumerate every open port before moving to the next host - a "boring" service is often where the real finding hides.</li>
              </ul>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">For defenders</h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm text-muted">
                <li>Restrict zone transfers to an explicit nameserver allow-list - on every nameserver, including old secondaries nobody remembers.</li>
                <li>Suppress or generalize service banners wherever the software allows it.</li>
                <li>Disable anonymous FTP, null SMB sessions, and directory listing unless there's a specific, current reason for each.</li>
                <li>Run your own periodic external attack-surface review - subdomain enumeration and certificate-transparency checks against your own domains, before someone else does it first.</li>
                <li>Re-audit old shares and services on a schedule - "set up for a project that ended two years ago" is a recurring theme in real findings.</li>
                <li>Monitor for scanning patterns at the network edge - an IDS/IPS tuned for recon-stage traffic buys real response time before exploitation ever starts.</li>
              </ul>
            </Card>
          </div>

          <Card className="mt-5">
            <h3 className="flex items-center gap-2 font-display text-base text-net"><ExternalLink aria-hidden="true" className="h-4 w-4" /> Further Practice (external, optional)</h3>
            <p className="mt-1.5 text-sm text-muted">Real, free, self-paced TryHackMe rooms if you want more reps beyond this session's own lab - not required, not graded.</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li><a href="https://tryhackme.com/room/passiverecon" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Passive Reconnaissance</a><span className="text-muted"> - WHOIS, dig, nslookup, DNSDumpster.</span></li>
              <li><a href="https://tryhackme.com/room/activerecon" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Active Reconnaissance</a><span className="text-muted"> - ping, traceroute, telnet, netcat.</span></li>
              <li><a href="https://tryhackme.com/room/furthernmap" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Nmap</a><span className="text-muted"> - the big one: TCP/UDP scans, host discovery, NSE scripts.</span></li>
              <li><a href="https://tryhackme.com/room/networkservices" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Network Services</a><span className="text-muted"> - SMB, Telnet, FTP enumeration.</span></li>
              <li><a href="https://tryhackme.com/room/networkservices2" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Network Services 2</a><span className="text-muted"> - NFS, SMTP, MySQL enumeration.</span></li>
              <li><a href="https://tryhackme.com/room/dnsindetail" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">DNS in Detail</a><span className="text-muted"> - discovery, deeper.</span></li>
            </ul>
            <p className="mt-3.5 text-sm text-muted">
              Want your own always-available target instead of a hosted room? <a href="https://sourceforge.net/projects/metasploitable/" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Metasploitable 2</a> is
              a free, official, intentionally vulnerable Linux VM (Rapid7) built specifically for this kind of practice -
              download it, run it locally in VirtualBox/VMware on a host-only or NAT network (never bridged onto a real
              network - it is deliberately full of real, unpatched vulnerabilities), and point everything from this
              session at it: port scans, banner grabs, anonymous FTP, and exposed SMB shares.
            </p>
          </Card>
        </AccordionTask>
        </div>
      </div>

      <DoneCard
        summary="You now think in terms of a full recon-to-report chain: the pentest lifecycle and why authorization scope comes first; passive vs active recon and the detection-risk tradeoff; DNS enumeration, recursion, and the zone-transfer misconfiguration; subdomain discovery and brute-forcing; reverse lookups and network ranges; network discovery (ICMP vs ARP); port scanning fundamentals and Nmap's scan types and port states; service enumeration across SMB/FTP/HTTP/DNS; banner grabbing and version fingerprinting; misconfigurations through a defensive lens; a professional seven-section reporting template; and real-world scenarios tying it all together with consolidated recommendations for both testers and defenders."
        footer="CyberLabs · Session 04 · Network Reconnaissance & Enumeration · built for Pentester & Red Team tracks"
        nextHref="/labs/session-4"
        nextLabel="Test your knowledge - Labs →"
      />
    </Layout>
  )
}

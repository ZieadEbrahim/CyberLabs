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
  Crosshair, Eye, Compass, Network, Share2, Layers, Globe, Users, KeyRound,
  FileSearch, Search, Satellite, Activity, Terminal, Database,
  Fingerprint, AlertTriangle, ShieldAlert, ClipboardList, TrendingUp,
} from 'lucide-react'

const TOC = [
  { num: 1, title: 'Recon in the Pentest Lifecycle & Rules of Engagement' },
  { num: 2, title: 'Passive vs Active Reconnaissance' },
  { num: 3, title: 'OSINT Methodology: Categories & Workflow' },
  { num: 4, title: 'DNS Reconnaissance: Records, Recursion & dnsrecon' },
  { num: 5, title: 'Zone Transfers: the AXFR Misconfiguration' },
  { num: 6, title: 'Subdomain Discovery & Brute-Forcing' },
  { num: 7, title: 'Reverse Lookups, Network Ranges & IP Intelligence' },
  { num: 8, title: 'Harvesting Emails, Employees & the Social Footprint' },
  { num: 9, title: 'Leaked Data & Breach Intelligence' },
  { num: 10, title: 'Metadata Analysis: Metagoofil & ExifTool' },
  { num: 11, title: 'Google Dorking & the Google Hacking Database' },
  { num: 12, title: 'Shodan: Internet-Wide Device Search' },
  { num: 13, title: 'Network Discovery: Finding Live Hosts' },
  { num: 14, title: 'Port Scanning Fundamentals with Nmap' },
  { num: 15, title: 'Service Enumeration: SMB, FTP, HTTP & DNS' },
  { num: 16, title: 'Banner Grabbing & Version Fingerprinting' },
  { num: 17, title: 'Identifying Misconfigurations - a Defensive Lens' },
  { num: 18, title: 'CVEs, CVSS & Vulnerability Research' },
  { num: 19, title: 'Writing a Professional Recon & Vulnerability Report' },
  { num: 20, title: 'Real-World Scenarios & Consolidated Recommendations' },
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
    return <SessionUnavailable sessionLabel="Session 04 · OSINT & Network Reconnaissance" />
  }

  return (
    <Layout sessionLabel="Session 04 · OSINT & Network Reconnaissance">
      <SessionHero
        eyebrow="# Session 04"
        title="OSINT & Network Reconnaissance:"
        accent="Enumeration & Vulnerability Analysis"
        sub="Before any exploit runs, someone has to build the map. This session is the practical heart of the kill chain - passive OSINT, active network discovery, port scanning, service enumeration, banner grabbing, and turning what you find into a prioritized, defensible vulnerability report."
        meta={[{ value: String(TOC.length), label: 'topics' }, { label: '~85 min read' }, { label: 'Track: Pentester & Red Team' }]}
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
              hands-on, legally, inside your own sandbox.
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
              [{ mono: true, text: '5' }, 'Reporting', 'The deliverable a client actually pays for - covered in section 19'],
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
            enumeration, enumeration feeds vulnerability analysis - the end goal of this session is being able to take one
            authorized target IP and produce a structured findings report, which is exactly what the lab at the end asks you
            to do.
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
              <p className="mt-1.5 text-sm text-muted"><b>Examples:</b> WHOIS, public DNS records, Shodan, cached search results, social media, breach databases.</p>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">Active recon</h3>
              <p className="mt-1.5 text-sm text-muted">Direct interaction with the target - sending packets, opening connections, requesting pages. Richer, more precise data, but higher visibility: this traffic can be logged, and can trip an IDS/IPS.</p>
              <p className="mt-1.5 text-sm text-muted"><b>Examples:</b> ping sweeps, Nmap scans, banner grabbing, directory brute-forcing.</p>
            </Card>
          </div>
          <Term>
            Detection risk:&nbsp;&nbsp;<Hl>LOW</Hl> ── WHOIS / DNS / Shodan / social media ─────────────── Nmap / banner grab / brute-force ── <Hl>HIGH</Hl>
          </Term>
          <Lens variant="blue" label="Manual vs automated">
            Think of passive recon as sitting in a coffee shop with a browser open - the target never knows you exist. Active
            recon means touching the wire: it generates logs, and a well-tuned IDS/IPS can flag it in real time. Real
            engagements start passive and only escalate to active within the scope both sides already agreed on - never the
            other way around, and never past the boundary the client signed off on.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(2)} num={3} icon={Compass} title="OSINT Methodology: Categories & Workflow">
          <p className="max-w-[760px] text-[16px]">
            <b>OSINT</b> (Open Source Intelligence) is passive recon's toolbox - everything from here through section 12 is
            built from these four categories, applied through a repeatable five-step workflow.
          </p>
          <DataTable
            headers={['Category', 'What it covers', 'Key tools']}
            rows={[
              ['Search Engines', 'Indexed and cached pages, advanced search operators', 'Google Dorking, cached-page lookups'],
              ['Public Records', 'Domain registrations, corporate filings, breach data', 'WHOIS, breach-database lookups'],
              ['Social Media', 'People, roles, and accidental tech-stack leaks', 'LinkedIn, Twitter/X, employee posts'],
              ['Domain Intelligence', 'WHOIS, DNS records, subdomains, TLS certificates', 'dig, dnsrecon, theHarvester, Recon-ng'],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">The OSINT workflow</h3>
          <Term>
            1. Define target &amp; scope&nbsp;→&nbsp;2. Collect public data&nbsp;→&nbsp;3. Map domains &amp; people&nbsp;→&nbsp;4. Correlate &amp; enrich&nbsp;→&nbsp;5. Feed into active recon
          </Term>
          <Lens variant="red" label="Red team lens">
            Step 1 is not optional. "Define target &amp; scope" is where you pin down exactly which domains, IP ranges, and
            organizations are in bounds before a single query runs - everything from section 4 onward assumes that boundary
            was already drawn on paper, signed, and agreed to.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(3)} num={4} icon={Network} title="DNS Reconnaissance: Records, Recursion & dnsrecon">
          <p className="max-w-[760px] text-[16px]">
            DNS is almost always the first active-ish (but still low-risk) step in domain intelligence - it reveals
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

        <AccordionTask ref={setRef(4)} num={5} icon={Share2} title="Zone Transfers: the AXFR Misconfiguration">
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

        <AccordionTask ref={setRef(5)} num={6} icon={Layers} title="Subdomain Discovery & Brute-Forcing">
          <p className="max-w-[760px] text-[16px]">
            Most organizations run far more subdomains than their main site suggests - forgotten dev/staging environments,
            internal tools accidentally exposed, old marketing microsites. Each one is a fresh piece of attack surface.
          </p>
          <DataTable
            headers={['Method', 'Command / approach']}
            rows={[
              ['Google Dork', { mono: true, text: 'site:example-corp.test -www.example-corp.test' }],
              ['theHarvester', { mono: true, text: 'theharvester -d example-corp.test -b google,bing,yahoo,netcraft,virustotal' }],
              ['Recon-ng module', { mono: true, text: 'use recon/domains-hosts/bing_domain_web' }],
              ['Recon-ng (API-key sources)', { mono: true, text: 'keys add bing_api <key>  then  use recon/domains-hosts/bing_domain_api' }],
              ['Certificate transparency / web tool', 'crt.sh, or a subdomain-lookup site - certificates leak every hostname they were ever issued for'],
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

        <AccordionTask ref={setRef(6)} num={7} icon={Globe} title="Reverse Lookups, Network Ranges & IP Intelligence">
          <p className="max-w-[760px] text-[16px]">
            Once you have some IPs, the direction reverses - working backward from an address to whatever else lives on
            its network, and enriching each one with ownership and geolocation context.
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

        <AccordionTask ref={setRef(7)} num={8} icon={Users} title="Harvesting Emails, Employees & the Social Footprint">
          <p className="max-w-[760px] text-[16px]">
            People are part of the attack surface too - a harvested employee list feeds phishing-simulation scoping,
            password-spray target lists, and social-engineering pretexts.
          </p>
          <DataTable
            headers={['Goal', 'Command / approach']}
            rows={[
              ['Email addresses', { mono: true, text: 'theharvester -d example-corp.test -b hunter > result.txt' }],
              ['Social accounts (LinkedIn)', { mono: true, text: 'theharvester -d example-corp.test -b linkedin' }],
              ['Social accounts (Twitter/X)', { mono: true, text: 'theharvester -d example-corp.test -b twitter' }],
              ['Employee discovery via Google', { mono: true, text: 'inurl:"linkedin.com/in/" "example-corp.test"' }],
            ]}
          />
          <p className="mt-3.5 max-w-[760px]">
            theHarvester's Hunter.io source needs an API key configured before it works - a common first-run stumbling
            block worth expecting, not a bug.
          </p>
          <Lens variant="blue" label="Manual vs automated">
            An employee list is a lead list, not a target list. In a real engagement, anything beyond passive collection -
            actually emailing, calling, or messaging a specific employee - is its own separately-scoped social-engineering
            engagement with its own legal and ethical guardrails, not something this recon phase authorizes by default.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(8)} num={9} icon={KeyRound} title="Leaked Data & Breach Intelligence">
          <p className="max-w-[760px] text-[16px]">
            Every large-scale data breach eventually ends up redistributed - as a searchable database, a paste-site dump,
            or a plaintext file traded in forums. Recon's job here is narrow and specific: check whether anything already
            public ties back to your target, not to go hunting for a breach yourself.
          </p>
          <DataTable
            headers={['Source', 'What it reveals']}
            rows={[
              ['Have I Been Pwned (haveibeenpwned.com)', 'Whether a specific email address or domain appears in a known breach, and which one'],
              ['Breach-data aggregators (e.g. DeHashed)', 'Searchable breached credential/PII dumps - often behind a paid tier, still passive'],
              ['Paste sites (Pastebin and similar)', 'Freshly dumped credentials, API keys, or internal config - often posted within hours of a breach'],
              ['Public code hosting (GitHub/GitLab)', 'Accidentally committed API keys, credentials, or internal hostnames - grep-able with dorks or dedicated scanners'],
            ]}
          />
          <Term>
            <Hl>$</Hl> curl -s "https://haveibeenpwned.com/api/v3/breachedaccount/user@example-corp.test" -H "hibp-api-key: &lt;key&gt;"<br />
            [{'{'}"Name":"ExampleBreach2022","BreachDate":"2022-03-01","DataClasses":["Email addresses","Passwords"]{'}'}]<br />
            <span className="text-muted">↳ this account's password from a 2022 breach may still be reused somewhere on the current target</span>
          </Term>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/0/06/Password_hacking_illustration.jpg"
            alt="A screen full of garbled encoded characters with the word PASSWORD highlighted in the middle"
            caption="A credential, isolated from the noise around it - the point of every source in this section"
            sourceHref="https://commons.wikimedia.org/wiki/File:Password_hacking_illustration.jpg"
          />
          <p className="mt-3.5 max-w-[760px]">
            GitHub/GitLab leaks are worth their own pass: search for the target's domain alongside common secret patterns
            (<code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">"example-corp.test" "api_key"</code>,{' '}
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">"example-corp.test" password</code>),
            or run a dedicated secret scanner like <b>TruffleHog</b> or <b>Gitleaks</b> across a target's public
            repositories.
          </p>
          <Lens variant="red" label="Red team lens">
            A breached email/password pair is a lead toward credential stuffing and password spraying, not a working
            credential by itself - most people who reused that password have since changed it, and actually testing it
            live is an active-recon action that needs its own explicit scope, same as anything else in this session past
            section 2. Treat a hit here as "this person/org has a documented history of exposed credentials," worth
            flagging in a report even when nothing is directly exploitable today.
          </Lens>
          <Lens variant="blue" label="Manual vs automated">
            Defensively, this is exactly why NIST SP 800-63B recommends checking new passwords against known-breached
            password lists, and why mandatory MFA matters more than password-complexity rules - a leaked password is
            eventually a certainty for any large enough user base, and the real question is whether that alone is enough
            to get in.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(9)} num={10} icon={FileSearch} title="Metadata Analysis: Metagoofil & ExifTool">
          <p className="max-w-[760px] text-[16px]">
            Public documents (PDFs, Word files, spreadsheets, slide decks) carry metadata their authors never meant to
            publish - usernames, internal software versions, even file paths from an employee's own machine.
          </p>
          <DataTable
            headers={['Tool', 'Usage']}
            rows={[
              [{ mono: true, text: 'metagoofil' }, { mono: true, text: 'metagoofil -d example-corp.test -t pdf,doc,xls,ppt -l 100 -n 10 -o metapdf -f result.html' }],
              [{ mono: true, text: 'exiftool' }, { mono: true, text: 'exiftool document.pdf' }],
              ['Google Dork (collect files first)', { mono: true, text: 'site:example-corp.test filetype:pdf' }],
            ]}
          />
          <Term>
            <Hl>$</Hl> exiftool report.pdf<br />
            Creator&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: jsmith<br />
            Producer&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: Microsoft Word for Office 365<br />
            Software&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: Acrobat Distiller 21.0<br />
            <span className="text-muted">↳ a real username, and two exact software versions - both worth checking against known CVEs</span>
          </Term>
          <FigureImage
            src="https://upload.wikimedia.org/wikipedia/commons/7/7e/ExifTool_screenshot.png"
            alt="Screenshot of ExifTool displaying dozens of embedded metadata fields read from a file, including software, camera, and timestamp information"
            caption="ExifTool reading a file's embedded metadata"
            sourceHref="https://commons.wikimedia.org/wiki/File:ExifTool_screenshot.png"
          />
          <p className="mt-3.5 max-w-[760px]">
            A related trick: Recon-ng's <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">discovery/info_disclosure/cache_snoop</code>{' '}
            module can reveal which antivirus product a mail server checks against, by querying the resolver's cache for
            signature-update domains.
          </p>
          <Lens variant="red" label="Red team lens">
            A harvested username plus a harvested email-naming convention (e.g. <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">first.last@</code>)
            is often enough to guess every other employee's login username without a single additional query - metadata
            and email harvesting compound each other.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(10)} num={11} icon={Search} title="Google Dorking & the Google Hacking Database">
          <p className="max-w-[760px] text-[16px]">
            Google (and any indexing search engine) has already crawled far more of a target's exposed surface than a
            quick manual look would ever find - advanced search operators surface it.
          </p>
          <DataTable
            headers={['Goal', 'Dork']}
            rows={[
              ['Subdomains', { mono: true, text: 'site:example-corp.test -www.example-corp.test' }],
              ['Specific file types', { mono: true, text: 'site:example-corp.test filetype:pdf' }],
              ['Keyword search within a site', { mono: true, text: 'site:example-corp.test "internal use only"' }],
              ['Exposed directory listings', { mono: true, text: 'site:example-corp.test intitle:"index of"' }],
              ['Exposed phpinfo() pages', { mono: true, text: 'site:example-corp.test inurl:phpinfo' }],
              ['Accidentally leaked credentials', { mono: true, text: 'site:example-corp.test intext:password' }],
              ['Employee search', { mono: true, text: 'inurl:"linkedin.com/in/" "example-corp.test"' }],
            ]}
          />
          <p className="mt-3.5 max-w-[760px]">
            The <b>Google Hacking Database</b> (exploit-db.com/google-hacking-database) catalogs thousands more of these
            dorks, categorized by what they expose - login portals, vulnerable server banners, sensitive files, and more.
          </p>
          <Lens variant="blue" label="Manual vs automated">
            Keep dorking at the conceptual level during training - practice the operators above against your own lab
            domain or a deliberately indexed test site, never against a real organization's live domain. The line between
            "demonstrating a search operator" and "actively probing a company you have no engagement with" is thinner than
            it feels, and only one side of it is legal.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(11)} num={12} icon={Satellite} title="Shodan: Internet-Wide Device Search">
          <p className="max-w-[760px] text-[16px]">
            Shodan continuously scans the entire public Internet and indexes what it finds - open ports, service banners,
            device types - making it searchable like a search engine, except the "pages" are live, exposed devices.
          </p>
          <DataTable
            headers={['Filter', 'Narrows results by']}
            rows={[
              [{ mono: true, text: 'product:"<name>"' }, 'A specific software/service product, e.g. an HTTP server or webcam platform'],
              [{ mono: true, text: 'port:<n>' }, 'A specific open port, e.g. 3389 for exposed RDP'],
              [{ mono: true, text: 'os:"<name>"' }, 'A specific operating system fingerprint'],
              [{ mono: true, text: 'country:<code>' }, 'A two-letter country code'],
              [{ mono: true, text: 'org:"<name>"' }, "A specific organization's registered network ranges"],
            ]}
          />
          <p className="mt-3.5 max-w-[760px]">
            These filters compose - <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">port:3389 country:de</code>{' '}
            finds exposed RDP specifically in Germany;{' '}
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">org:"Example Hosting Ltd" port:22</code>{' '}
            narrows to one authorized client's own network ranges during a real engagement.
          </p>
          <Lens variant="red" label="Red team lens">
            Shodan is purely passive - you never touch the target, you're querying Shodan's own index. That makes it
            tempting to treat as consequence-free, but <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">org:</code>-scoped
            searches against a real company you have no engagement with is still reconnaissance against a target you
            aren't authorized to test - the passive/active distinction from section 2 is about detection risk, not about
            whether authorization is required.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(12)} num={13} icon={Activity} title="Network Discovery: Finding Live Hosts">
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

        <AccordionTask ref={setRef(13)} num={14} icon={Terminal} title="Port Scanning Fundamentals with Nmap">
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

        <AccordionTask ref={setRef(14)} num={15} icon={Database} title="Service Enumeration: SMB, FTP, HTTP & DNS">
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
              ['DNS', { mono: true, text: '53' }, 'Record types, zone transfer exposure, subdomains (ties back to sections 4-6)'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Enumerate every open port before moving on to the next host, even ones that look boring at first glance - a
            "just FTP" finding with anonymous login enabled has, in real engagements, turned out to hold an entire
            unprotected backup archive.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(15)} num={16} icon={Fingerprint} title="Banner Grabbing & Version Fingerprinting">
          <p className="max-w-[760px] text-[16px]">
            A <b>banner</b> is the metadata a service announces the moment you connect to it - almost always including the
            exact product name and version. That version string maps directly to known CVEs, which is exactly why it
            matters this much.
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
            known-vulnerable versions fast. <b>Defenders</b> should suppress or generalize banners specifically to slow
            that process down - it doesn't fix an underlying vulnerability, but it removes the free, unauthenticated
            version disclosure that makes finding it effortless.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(16)} num={17} icon={AlertTriangle} title="Identifying Misconfigurations - a Defensive Lens">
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
              ['Publicly exposed internal services', 'An admin panel or database reachable straight from the internet', 'Put internal-only services behind a VPN or allow-listed network, never on a public interface'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            Frame every one of these as "here is the weakness, here is why it matters, here is the fix" in your own notes
            as you go - that habit is what turns a scan result into something a report reader (who is very often not a
            technical person) can actually act on.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(17)} num={18} icon={ShieldAlert} title="CVEs, CVSS & Vulnerability Research">
          <p className="max-w-[760px] text-[16px]">
            A <b>CVE</b> (Common Vulnerabilities and Exposures) is a unique identifier for one publicly disclosed
            vulnerability - not an exploit, just a name everyone can agree refers to the same flaw. <b>CVE-2021-44228</b>{' '}
            ("Log4Shell") is a well-known real example: unauthenticated remote code execution in the widely-used Log4j
            logging library, assigned that single identifier so every advisory, patch, and report could reference the exact
            same issue.
          </p>
          <DataTable
            headers={['CVE', 'Name', 'What it actually is']}
            rows={[
              ['CVE-2021-44228', 'Log4Shell', 'Unauthenticated RCE in Log4j via crafted log input - affects any app using the vulnerable library, regardless of OS'],
              ['CVE-2017-0144', 'EternalBlue / MS17-010', "Unauthenticated RCE in Windows' own SMBv1 implementation - the exploit behind WannaCry. Windows-specific: it targets a bug in Microsoft's SMB code, not the SMB protocol itself, so it has no equivalent on Samba or any other SMB implementation"],
            ]}
          />
          <Lens variant="blue" label="Manual vs automated">
            EternalBlue is a useful example precisely because a version number alone doesn't prove exploitability - it
            requires SMBv1 specifically. A target running only SMB2/3 (checkable directly, e.g. Nmap's{' '}
            <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">smb-protocols</code> script) is not a
            candidate for it regardless of what any banner or port scan implies. This exact check is one of this
            session's own lab tasks - confirming a real target's dialect list before concluding anything, rather than
            assuming from the port being open.
          </Lens>
          <DataTable
            headers={['CVSS score', 'Severity']}
            rows={[
              ['0.1 - 3.9', 'Low'],
              ['4.0 - 6.9', 'Medium'],
              ['7.0 - 8.9', 'High'],
              ['9.0 - 10.0', 'Critical'],
            ]}
          />
          <h3 className="mt-5 font-display text-base text-net">Vulnerability disclosure lifecycle</h3>
          <Term>
            Discovery&nbsp;→&nbsp;Private disclosure to the vendor&nbsp;→&nbsp;Patch developed&nbsp;→&nbsp;CVE assigned&nbsp;→&nbsp;Public advisory
          </Term>
          <h3 className="mt-5 font-display text-base text-net">Vulnerability research workflow</h3>
          <Term>
            1. Version from a banner&nbsp;→&nbsp;2. Search a CVE database&nbsp;→&nbsp;3. Read the advisory &amp; CVSS score&nbsp;→&nbsp;4. Assess real-world risk&nbsp;→&nbsp;5. Recommend the fix
          </Term>
          <DataTable
            headers={['Resource', 'What it is']}
            rows={[
              ['NVD - nvd.nist.gov', 'The authoritative CVE and CVSS feed, maintained by NIST'],
              ['CVE Details - cvedetails.com', 'Browsable by vendor, product, and year'],
              ['Exploit-DB - exploit-db.com', 'Archive of proof-of-concept exploits for disclosed vulnerabilities'],
            ]}
          />
          <Lens variant="red" label="Red team lens">
            A CVE is an identifier, not permission. Researching and verifying that a version is vulnerable is legitimate
            work at every stage of this session - actually running an exploit against it is a separate action that is
            <b> only</b> ever done against an authorized target within an agreed scope. Responsible disclosure is the
            standard this cohort is expected to uphold if you ever find something new yourself.
          </Lens>
        </AccordionTask>

        <AccordionTask ref={setRef(18)} num={19} icon={ClipboardList} title="Writing a Professional Recon & Vulnerability Report">
          <p className="max-w-[760px] text-[16px]">
            Everything above is worthless to a client if it isn't written down clearly. A real engagement's deliverable is
            the report, not the terminal history - use this eight-section structure for every recon engagement, including
            this session's own lab.
          </p>
          <DataTable
            headers={['#', 'Section', 'Contents']}
            rows={[
              [{ mono: true, text: '1' }, 'Target Information', 'Scope, IP range/domains, and the engagement window'],
              [{ mono: true, text: '2' }, 'Reconnaissance Results', 'A summary of the OSINT/passive-recon phase'],
              [{ mono: true, text: '3' }, 'Hosts Identified', 'Every live IP found during network discovery'],
              [{ mono: true, text: '4' }, 'Open Ports', 'A per-host table of port and state'],
              [{ mono: true, text: '5' }, 'Services Discovered', 'Service, version, and the evidence (banner/command output) behind it'],
              [{ mono: true, text: '6' }, 'Potential Misconfigurations', 'Framed defensively - finding plus why it matters'],
              [{ mono: true, text: '7' }, 'Relevant CVEs', 'CVE IDs and CVSS scores tied to the versions found'],
              [{ mono: true, text: '8' }, 'Recommendations', 'Prioritized, concrete, actionable remediation - not just "patch everything"'],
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

        <AccordionTask ref={setRef(19)} num={20} icon={TrendingUp} title="Real-World Scenarios & Consolidated Recommendations">
          <p className="max-w-[760px] text-[16px]">
            Four composite scenarios - built from patterns that show up repeatedly in real engagements, not any single named
            incident - showing how the pieces of this session chain together in practice.
          </p>
          <Card>
            <h3 className="font-display text-base text-net">Scenario A - The Forgotten Subdomain</h3>
            <p className="mt-1.5 text-sm text-muted">
              Certificate-transparency lookup during subdomain discovery (section 6) surfaces{' '}
              <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">staging-crm.example-corp.test</code> -
              nobody remembered it existed. It's running a two-year-old CRM build with its default admin password never
              rotated. <b>Lesson:</b> a "throwaway" environment is still attack surface; certificate transparency logs
              remember what teams forget.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-base text-net">Scenario B - The Zone Transfer That Should Never Have Worked</h3>
            <p className="mt-1.5 text-sm text-muted">
              A secondary nameserver, added years ago and never revisited, still allows AXFR from any IP (section 5). One
              query leaks the internal hostname scheme for an entire private network segment - information the primary
              nameserver correctly refuses to hand out. <b>Lesson:</b> a security control is only as strong as its least
              maintained instance.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-base text-net">Scenario C - The Banner That Named the CVE</h3>
            <p className="mt-1.5 text-sm text-muted">
              A routine banner grab (section 16) against a public-facing service returns a version three years out of
              patch. A two-minute NVD lookup (section 18) turns up a matching high-severity CVE with a public advisory -
              the entire finding, start to finish, came from one unauthenticated connection. <b>Lesson:</b> version
              disclosure alone can be enough to prioritize an entire remediation sprint.
            </p>
          </Card>
          <Card>
            <h3 className="font-display text-base text-net">Scenario D - The LinkedIn Leak</h3>
            <p className="mt-1.5 text-sm text-muted">
              Employee harvesting (section 8) plus a guessed <code className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-net">first.last@</code>{' '}
              naming convention produces a clean list of valid company email addresses with zero direct contact made. In a
              real engagement this feeds a separately-scoped phishing simulation; the recon phase's job stops at the list,
              not the click. <b>Lesson:</b> passive OSINT alone can fully de-anonymize an org chart.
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
                <li>Treat a CVE match as a hypothesis to verify, not a confirmed finding - the banner said the version, but confirm the vulnerable code path actually applies before reporting it as critical.</li>
              </ul>
            </Card>
            <Card>
              <h3 className="font-display text-base text-net">For defenders</h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm text-muted">
                <li>Restrict zone transfers to an explicit nameserver allow-list - on every nameserver, including old secondaries nobody remembers.</li>
                <li>Suppress or generalize service banners wherever the software allows it.</li>
                <li>Disable anonymous FTP, null SMB sessions, and directory listing unless there's a specific, current reason for each.</li>
                <li>Run your own periodic external attack-surface review - subdomain enumeration, Shodan self-lookups, and certificate-transparency checks against your own domains, before someone else does it first.</li>
                <li>Patch on a schedule prioritized by CVSS score and real exposure, not by patch age alone.</li>
                <li>Monitor for scanning patterns at the network edge - an IDS/IPS tuned for recon-stage traffic buys real response time before exploitation ever starts.</li>
              </ul>
            </Card>
          </div>

          <Card className="mt-5">
            <h3 className="flex items-center gap-2 font-display text-base text-net"><ExternalLink aria-hidden="true" className="h-4 w-4" /> Further Practice (external, optional)</h3>
            <p className="mt-1.5 text-sm text-muted">Real, free, self-paced TryHackMe rooms if you want more reps beyond this session's own lab - not required, not graded.</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li><a href="https://tryhackme.com/room/passiverecon" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Passive Reconnaissance</a><span className="text-muted"> - WHOIS, dig, nslookup, DNSDumpster, Shodan.</span></li>
              <li><a href="https://tryhackme.com/room/activerecon" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Active Reconnaissance</a><span className="text-muted"> - ping, traceroute, telnet, netcat.</span></li>
              <li><a href="https://tryhackme.com/room/furthernmap" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Nmap</a><span className="text-muted"> - the big one: TCP/UDP scans, host discovery, NSE scripts.</span></li>
              <li><a href="https://tryhackme.com/room/ohsint" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">OhSINT</a><span className="text-muted"> - a self-contained OSINT challenge.</span></li>
              <li><a href="https://tryhackme.com/room/googledorking" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Google Dorking</a><span className="text-muted"> - advanced search operators, hands-on.</span></li>
              <li><a href="https://tryhackme.com/room/shodan" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Shodan.io</a><span className="text-muted"> - filter syntax, hands-on.</span></li>
              <li><a href="https://tryhackme.com/room/networkservices" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Network Services</a><span className="text-muted"> - SMB, Telnet, FTP enumeration.</span></li>
              <li><a href="https://tryhackme.com/room/networkservices2" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Network Services 2</a><span className="text-muted"> - NFS, SMTP, MySQL enumeration.</span></li>
              <li><a href="https://tryhackme.com/room/contentdiscovery" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Content Discovery</a><span className="text-muted"> - web enumeration.</span></li>
              <li><a href="https://tryhackme.com/room/dnsindetail" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">DNS in Detail</a><span className="text-muted"> - discovery, deeper.</span></li>
              <li><a href="https://tryhackme.com/room/vulnerabilities101" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Vulnerabilities 101</a><span className="text-muted"> - NVD, CVE, Exploit-DB in practice.</span></li>
            </ul>
            <p className="mt-3.5 text-sm text-muted">
              Want your own always-available target instead of a hosted room? <a href="https://sourceforge.net/projects/metasploitable/" target="_blank" rel="noopener noreferrer" className="text-net underline underline-offset-2">Metasploitable 2</a> is
              a free, official, intentionally vulnerable Linux VM (Rapid7) built specifically for this kind of practice -
              download it, run it locally in VirtualBox/VMware on a host-only or NAT network (never bridged onto a real
              network - it is deliberately full of real, unpatched vulnerabilities), and point everything from this
              session at it: port scans, banner grabs, anonymous FTP, exposed SMB shares, and several real CVEs besides.
            </p>
          </Card>
        </AccordionTask>
        </div>
      </div>

      <DoneCard
        summary="You now think in terms of a full recon-to-report chain: the pentest lifecycle and why authorization scope comes first; passive vs active recon and the detection-risk tradeoff; OSINT's four categories and five-step workflow; DNS enumeration, recursion, and the zone-transfer misconfiguration; subdomain discovery and brute-forcing; reverse lookups and IP intelligence; email/employee harvesting; leaked data and breach intelligence (HaveIBeenPwned, paste sites, leaked secrets on GitHub); metadata analysis; Google Dorking and the GHDB; Shodan's filter syntax; network discovery (ICMP vs ARP); port scanning fundamentals and Nmap's scan types and port states; service enumeration across SMB/FTP/HTTP/DNS; banner grabbing and version fingerprinting; misconfigurations through a defensive lens; CVEs, CVSS, and a real vulnerability-research workflow; a professional eight-section reporting template; and real-world scenarios tying it all together with consolidated recommendations for both testers and defenders."
        footer="CyberLabs · Session 04 · OSINT & Network Reconnaissance · built for Pentester & Red Team tracks"
        nextHref="/labs/session-4"
        nextLabel="Test your knowledge - Labs →"
      />
    </Layout>
  )
}

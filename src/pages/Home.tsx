import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Card from '@/components/ui/Card'
import { buttonVariants } from '@/components/ui/Button'
import { SESSION_PROGRESS } from '@/data/progress'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useAuth } from '@/contexts/AuthContext'
import { Activity, Target, Shield } from 'lucide-react'

function HeroTerminal() {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-line shadow-md lg:block">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface2 px-3.5 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-redx/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amberx/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-greenx/70" />
        <span className="ml-2.5 font-mono text-[11px] text-muted">student@cyberlabs:~</span>
      </div>
      <div className="term rounded-none border-none text-[12.5px] text-[#C7C7D1]">
        <div>
          <span className="text-[#8F8FF5]">$</span> nmap -sV 10.10.14.22
        </div>
        <div className="text-[#8B8B96]">Starting Nmap 7.94 ( https://nmap.org )</div>
        <div className="mt-2">
          PORT&nbsp;&nbsp;&nbsp;&nbsp;STATE <span className="text-[#4ADE80]">SERVICE</span> VERSION
        </div>
        <div>22/tcp&nbsp;&nbsp;<span className="text-[#4ADE80]">open</span>&nbsp;&nbsp;ssh&nbsp;&nbsp;&nbsp;&nbsp;OpenSSH 8.9</div>
        <div>80/tcp&nbsp;&nbsp;<span className="text-[#4ADE80]">open</span>&nbsp;&nbsp;http&nbsp;&nbsp;&nbsp;&nbsp;nginx 1.24.0</div>
        <div>3306/tcp <span className="text-[#4ADE80]">open</span>&nbsp;&nbsp;mysql&nbsp;&nbsp;&nbsp;MySQL 8.0.36</div>
        <div className="mt-2">
          <span className="text-[#8F8FF5]">$</span> curl -s 10.10.14.22/robots.txt
        </div>
        <div className="text-[#F0B058]">Disallow: /admin-backup/</div>
        <div className="mt-2 flex items-center gap-1">
          <span className="text-[#8F8FF5]">$</span>
          <span className="inline-block h-3.5 w-1.5 animate-pulse bg-[#8B8B96]/70" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { user } = useAuth()
  const { currentIndex } = useOverallProgress()

  const ctaHref = user ? SESSION_PROGRESS[currentIndex === -1 ? 0 : currentIndex].href : '/signup'
  const ctaText = user ? 'Continue training →' : 'Get started →'

  return (
    <Layout>
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-120px] h-[420px] w-[820px] -translate-x-1/2 rounded-full blur-[110px]"
          style={{
            background: 'radial-gradient(closest-side, var(--color-net), transparent)',
            opacity: 'var(--hero-glow-opacity)',
          }}
        />
        <div className="relative mx-auto max-w-[1100px] px-5.5 pt-28 pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_460px]">
            <div>
              <div className="font-mono text-xs uppercase tracking-[2.5px] text-muted"># CyberLabs</div>
              <h1 className="mt-4 mb-5 font-display text-[clamp(36px,6vw,60px)] font-bold leading-[1.08] tracking-tight">
                Stop reading about hacking.
                <br />
                <span className="text-net">Start doing it.</span>
              </h1>
              <p className="max-w-[540px] text-[17px] leading-relaxed text-muted">
                CyberLabs is a hands-on training ground for students stepping into cybersecurity - not another slide
                deck. Real networking, real recon, real tool output, explained from zero.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={ctaHref} className={buttonVariants({ variant: 'primary', size: 'lg' }) + ' no-underline'}>
                  {ctaText}
                </Link>
                {!user && (
                  <Link to="/login" className={buttonVariants({ variant: 'outline', size: 'lg' }) + ' no-underline'}>
                    Sign in
                  </Link>
                )}
              </div>
            </div>

            <HeroTerminal />
          </div>

          <div className="mt-20 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="rounded-lg p-4.5 transition-colors hover:border-net/45">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-net/10 text-net">
                <Activity className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 mb-2 font-display text-base font-semibold text-ink">Watch it happen</h3>
              <p className="text-[13.5px] leading-relaxed text-muted">
                Every concept is simulated live in the browser - not just described in a paragraph.
              </p>
            </Card>
            <Card className="rounded-lg p-4.5 transition-colors hover:border-net/45">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-redx/10 text-redx">
                <Target className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 mb-2 font-display text-base font-semibold text-ink">Practice for real</h3>
              <p className="text-[13.5px] leading-relaxed text-muted">
                Hands-on exercises against a simulated target - recon, ports, flags, exactly like a real engagement.
              </p>
            </Card>
            <Card className="rounded-lg p-4.5 transition-colors hover:border-net/45">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-bluex/10 text-bluex">
                <Shield className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 mb-2 font-display text-base font-semibold text-ink">Both sides of the fence</h3>
              <p className="text-[13.5px] leading-relaxed text-muted">
                Every concept comes with a red-team lens and a blue-team lens - how to break it, and how to catch it.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}

import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Card from '@/components/content/Card'
import { SESSION_PROGRESS } from '@/data/progress'
import { useOverallProgress } from '@/hooks/useSessionProgress'
import { useAuth } from '@/contexts/AuthContext'
import { Activity, Target, Shield } from 'lucide-react'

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
        <div className="relative mx-auto max-w-[760px] px-5.5 pt-28 pb-24">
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
            <Link
              to={ctaHref}
              className="inline-flex items-center rounded-lg bg-net px-6.5 py-3 font-display text-[15px] font-semibold text-white no-underline shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-net)_25%,transparent),0_8px_20px_-8px_color-mix(in_srgb,var(--color-net)_35%,transparent)] transition hover:brightness-110"
            >
              {ctaText}
            </Link>
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center rounded-lg border border-line px-6.5 py-3 font-display text-[15px] text-ink no-underline transition hover:border-net hover:text-net"
              >
                Sign in
              </Link>
            )}
          </div>

          <div className="mt-20 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="mt-0">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-net/10 text-net">
                <Activity className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 mb-2 font-display text-base font-semibold text-ink">Watch it happen</h3>
              <p className="text-[13.5px] leading-relaxed text-muted">
                Every concept is simulated live in the browser - not just described in a paragraph.
              </p>
            </Card>
            <Card className="mt-0">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-redx/10 text-redx">
                <Target className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 mb-2 font-display text-base font-semibold text-ink">Practice for real</h3>
              <p className="text-[13.5px] leading-relaxed text-muted">
                Hands-on exercises against a simulated target - recon, ports, flags, exactly like a real engagement.
              </p>
            </Card>
            <Card className="mt-0">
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

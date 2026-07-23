import { Link } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <Layout>
      <div className="mx-auto flex max-w-[600px] flex-col items-center px-5.5 pt-24 pb-16 text-center">
        <Compass className="h-11 w-11 text-net" aria-hidden="true" />
        <div className="mt-4 font-mono text-[13px] uppercase tracking-[2px] text-net"># 404</div>
        <h1 className="mt-2 font-display text-[clamp(26px,4vw,38px)] font-bold">This page doesn't exist</h1>
        <p className="mt-3 text-base text-muted">
          Whatever you were looking for isn't at this address - check the link, or head back and pick a session from the list.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-lg bg-net px-6 py-3 font-display text-[15px] font-semibold text-white no-underline transition hover:brightness-110"
        >
          Back to Home
        </Link>
      </div>
    </Layout>
  )
}

import type { ReactNode } from 'react'
import WireProgress from './WireProgress'
import TopBar from './TopBar'

export default function Layout({
  children,
  sessionLabel,
}: {
  children: ReactNode
  sessionLabel?: string
}) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:rounded-md focus:bg-net focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <WireProgress />
      <TopBar sessionLabel={sessionLabel} />
      <main id="main-content">{children}</main>
    </>
  )
}

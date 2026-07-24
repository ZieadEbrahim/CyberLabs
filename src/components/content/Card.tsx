import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export default function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'mt-4 rounded-xl border border-line bg-surface2 p-6 shadow-sm transition-colors hover:border-net/45',
        className,
      )}
    >
      {children}
    </div>
  )
}

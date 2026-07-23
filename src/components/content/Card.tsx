import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export default function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'mt-3.5 rounded-lg border border-line bg-surface2 p-4.5 transition-colors hover:border-net/45',
        className,
      )}
    >
      {children}
    </div>
  )
}

import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/** Generic elevated surface (shadow-sm + border) — the auth form panel and Home's
 *  feature cards. Not the same component as content/Card.tsx, which is a lesson-content
 *  block used throughout Session1/Session2 and out of scope here. */
export default function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-xl border border-line bg-surface2 shadow-sm', className)} {...props} />
  )
}

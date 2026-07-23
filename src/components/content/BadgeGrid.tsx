import { Lock } from 'lucide-react'
import { BADGES, type BadgeContext } from '@/data/badges'
import { cn } from '@/lib/utils'

export default function BadgeGrid({ ctx }: { ctx: BadgeContext }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {BADGES.map((badge) => {
        const earned = badge.earned(ctx)
        return (
          <div
            key={badge.key}
            title={earned ? badge.description : `Locked - ${badge.description}`}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-lg border px-3 py-4 text-center transition',
              earned ? 'border-greenx bg-greenx/8' : 'border-line bg-surface opacity-55',
            )}
          >
            <span className="relative flex h-9 w-9 items-center justify-center">
              <badge.icon aria-hidden="true" className={earned ? 'h-7 w-7 text-greenx' : 'h-7 w-7 text-muted'} strokeWidth={1.75} />
              {!earned && (
                <Lock aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-surface p-0.5 text-muted" />
              )}
            </span>
            <span className={cn('font-display text-xs font-semibold', earned ? 'text-ink' : 'text-muted')}>{badge.label}</span>
          </div>
        )
      })}
    </div>
  )
}

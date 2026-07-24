import { forwardRef, type ReactNode } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'

interface AccordionTaskProps {
  num: string | number
  title: string
  icon?: LucideIcon
  defaultOpen?: boolean
  children: ReactNode
}

/**
 * A single collapsible topic - native <details>/<summary> under the hood, so
 * "expand all / collapse all" can just imperatively flip el.open via refs
 * instead of needing controlled state for every section.
 */
const AccordionTask = forwardRef<HTMLDetailsElement, AccordionTaskProps>(
  ({ num, title, icon: Icon, defaultOpen, children }, ref) => {
    return (
      <details
        ref={ref}
        open={defaultOpen}
        // scroll-mt clears the sticky top bar when jumped to via the "jump to topic" nav or a direct link
        className="group mt-5 scroll-mt-16 overflow-hidden rounded-xl border border-line border-l-4 bg-surface shadow-sm transition-colors open:border-[#2c4468] open:border-l-net open:shadow-md"
      >
        <summary className="flex cursor-pointer list-none items-center gap-4 px-6.5 py-5.5 transition hover:bg-white/[0.025] [&::-webkit-details-marker]:hidden">
          {Icon && (
            <span aria-hidden="true" className="flex h-12 w-12 flex-none items-center justify-center rounded-xl border border-line bg-surface2 text-net transition-colors group-open:border-net/60">
              <Icon className="h-5.5 w-5.5" strokeWidth={2} />
            </span>
          )}
          <span className="flex-none whitespace-nowrap rounded-lg border border-line bg-surface2 px-3.5 py-2 font-display text-[13px] font-bold tracking-wide text-net">
            {num}
          </span>
          <span className="flex-1 font-display text-[19px] font-semibold leading-tight">{title}</span>
          <ChevronDown aria-hidden="true" className="h-5 w-5 flex-none text-muted transition-transform duration-250 group-open:rotate-180 group-open:text-net" />
        </summary>
        <div className="border-t border-line px-7 pb-8.5 pt-2">
          <div className="task-body-inner space-y-3.5">{children}</div>
        </div>
      </details>
    )
  },
)
AccordionTask.displayName = 'AccordionTask'
export default AccordionTask

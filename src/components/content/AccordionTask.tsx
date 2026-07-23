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
        className="group mt-3.5 scroll-mt-16 overflow-hidden rounded-md border border-line border-l-[3px] bg-surface transition-colors open:border-[#2c4468] open:border-l-net"
      >
        <summary className="flex cursor-pointer list-none items-center gap-3.5 px-5 py-4 transition hover:bg-white/[0.025] [&::-webkit-details-marker]:hidden">
          {Icon && (
            <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-line bg-surface2 text-net transition-colors group-open:border-net/60">
              <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
          )}
          <span className="flex-none whitespace-nowrap rounded-lg border border-line bg-surface2 px-3 py-1.5 font-display text-xs font-bold tracking-wide text-net">
            {num}
          </span>
          <span className="flex-1 font-display text-[16.5px] font-semibold leading-tight">{title}</span>
          <ChevronDown aria-hidden="true" className="h-[18px] w-[18px] flex-none text-muted transition-transform duration-250 group-open:rotate-180 group-open:text-net" />
        </summary>
        <div className="border-t border-line px-5.5 pb-6.5 pt-1">
          <div className="task-body-inner space-y-3">{children}</div>
        </div>
      </details>
    )
  },
)
AccordionTask.displayName = 'AccordionTask'
export default AccordionTask

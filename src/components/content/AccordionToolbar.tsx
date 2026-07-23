export default function AccordionToolbar({
  onExpandAll,
  onCollapseAll,
}: {
  onExpandAll: () => void
  onCollapseAll: () => void
}) {
  return (
    <div className="-mt-1 mb-2 flex justify-end gap-2.5">
      <button
        type="button"
        onClick={onExpandAll}
        className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-muted transition-all hover:border-net hover:text-net"
      >
        Expand all
      </button>
      <button
        type="button"
        onClick={onCollapseAll}
        className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-muted transition-all hover:border-net hover:text-net"
      >
        Collapse all
      </button>
    </div>
  )
}

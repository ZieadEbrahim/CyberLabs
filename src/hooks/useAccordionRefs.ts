import { useEffect, useRef, useState } from 'react'

/** Holds refs to a set of native <details> accordion items so "expand/collapse
 *  all" can imperatively flip them, and tracks which ones have been opened
 *  (read) at least once - powers the reading-progress bar and sidebar-nav
 *  checkmarks on session pages. Local-only, resets on reload - this is a
 *  visual reading affordance, not a graded/synced progress metric. */
export function useAccordionRefs(count: number) {
  const refs = useRef<(HTMLDetailsElement | null)[]>(Array(count).fill(null))
  const [openedIndices, setOpenedIndices] = useState<Set<number>>(new Set())

  function setRef(i: number) {
    return (el: HTMLDetailsElement | null) => { refs.current[i] = el }
  }

  // Runs once after the initial render, when every ref is already populated -
  // attaching listeners here (rather than inside setRef, which is a fresh
  // function identity every render) avoids re-adding a duplicate listener to
  // the same element on every re-render.
  useEffect(() => {
    function markOpened(i: number) {
      setOpenedIndices((prev) => {
        if (prev.has(i)) return prev
        const next = new Set(prev)
        next.add(i)
        return next
      })
    }
    const cleanups: (() => void)[] = []
    refs.current.forEach((el, i) => {
      if (!el) return
      // A section rendered open by default never fires its own 'toggle' for
      // that initial state - only for later changes - so seed it here too.
      if (el.open) markOpened(i)
      const handler = () => { if (el.open) markOpened(i) }
      el.addEventListener('toggle', handler)
      cleanups.push(() => el.removeEventListener('toggle', handler))
    })
    return () => cleanups.forEach((cleanup) => cleanup())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function expandAll() {
    refs.current.forEach((el) => { if (el) el.open = true })
  }
  function collapseAll() {
    refs.current.forEach((el) => { if (el) el.open = false })
  }
  function jumpTo(i: number) {
    const el = refs.current[i]
    if (!el) return
    el.open = true
    // wait a frame so the browser has laid out the now-open <details> before scrolling to it
    requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  return { setRef, expandAll, collapseAll, jumpTo, openedIndices }
}

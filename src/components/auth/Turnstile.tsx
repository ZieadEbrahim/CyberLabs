import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string
      reset: (widgetId: string) => void
      remove: (widgetId: string) => void
    }
  }
}

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined

export interface TurnstileHandle {
  /** Cloudflare tokens are single-use and expire after ~5 minutes - callers
   *  must reset the widget after a failed submit (for ANY reason, not just a
   *  captcha failure) so the next attempt gets a fresh token. Without this,
   *  a retry silently reuses the already-consumed token and the backend
   *  rejects it with "CAPTCHA verification failed", masking the real error
   *  (wrong password, unverified email, etc). */
  reset: () => void
}

/**
 * Renders nothing if no site key is configured (e.g. local dev without
 * CAPTCHA keys set up) - the backend skips verification the same way when
 * TURNSTILE_SECRET_KEY is unset, so the two stay in sync.
 */
const Turnstile = forwardRef<TurnstileHandle, { onToken: (token: string | null) => void }>(function Turnstile(
  { onToken },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  useImperativeHandle(ref, () => ({
    reset() {
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current)
      onToken(null)
    },
  }))

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return
    let cancelled = false
    let pollId: number | undefined

    function render() {
      const container = containerRef.current
      if (cancelled || !window.turnstile || !container || widgetId.current) return
      widgetId.current = window.turnstile.render(container, {
        sitekey: SITE_KEY,
        callback: (token: string) => onToken(token),
        'expired-callback': () => onToken(null),
        'error-callback': () => onToken(null),
      })
    }

    if (window.turnstile) {
      render()
    } else {
      pollId = window.setInterval(() => {
        if (window.turnstile) {
          window.clearInterval(pollId)
          render()
        }
      }, 100)
    }

    return () => {
      cancelled = true
      if (pollId) window.clearInterval(pollId)
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
    }
  }, [onToken])

  if (!SITE_KEY) return null
  return <div ref={containerRef} className="mt-1" />
})

export default Turnstile

import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
}
interface State {
  error: Error | null
}

/**
 * Catches render/lifecycle errors anywhere below it and shows a real,
 * readable error message instead of a silent black screen (a blank #root
 * is what an uncaught error looks like by default - see the Quiz store bug).
 * Class component because React has no hook-based error boundary API.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[CyberLabs] Uncaught render error:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-6 py-16">
        <div className="max-w-[600px] rounded-md border border-redx bg-redx/6 p-7">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 flex-none text-redx" />
            <h1 className="font-display text-xl font-bold text-ink">Something broke on this page</h1>
          </div>
          <p className="mt-3 text-sm text-muted">
            This is a real bug, not you doing anything wrong. Here's exactly what happened, which is the fastest way to get it fixed:
          </p>
          <pre className="term mt-4 max-h-[240px] overflow-auto whitespace-pre-wrap text-redx">
            {error.name}: {error.message}
            {error.stack ? '\n\n' + error.stack : ''}
          </pre>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="/"
              className="inline-flex items-center rounded-lg bg-net px-5 py-2.5 font-display text-sm font-semibold text-white no-underline"
            >
              Back to Home
            </a>
            <button
              onClick={() => window.location.reload()}
              className="rounded-md border border-line px-5 py-2.5 font-display text-sm text-ink"
            >
              Reload this page
            </button>
          </div>
        </div>
      </div>
    )
  }
}

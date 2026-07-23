import { Loader2 } from 'lucide-react'

export default function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-7 w-7 animate-spin text-net" strokeWidth={2} />
    </div>
  )
}

import '@/lightbox/loading.css'
import type { LoadPhase } from '@/lightbox/load.ts'

/** What stands in for an item that is not there to look at yet. */
export function Loading({ phase, what }: { phase: LoadPhase; what: string }) {
  if (phase === 'loaded') return null
  if (phase === 'failed') {
    return (
      <div className="lightbox__loading" role="alert">
        <p className="lightbox__loadFailed">this {what} has not loaded</p>
      </div>
    )
  }
  return (
    <div className="lightbox__loading" role="status" aria-label={`Loading ${what}`}>
      <span className="lightbox__spinner" />
    </div>
  )
}

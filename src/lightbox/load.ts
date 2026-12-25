import { useCallback, useLayoutEffect, useRef, useState } from 'react'

/** How long an item may load before the lightbox says it has not. One that
 *  arrives later is still shown. */
export const LOAD_LIMIT_MS = 20_000

export type LoadPhase = 'loading' | 'loaded' | 'failed'

export interface LoadWatch {
  loaded: () => void
  failed: () => void
  /** Stop watching: nothing is reported after. */
  stop: () => void
}

/** Follow one item from `loading`, reporting each phase it moves to. An iframe
 *  has no error event, so silence for `limitMs` counts as a failure. */
export function watchLoad(report: (phase: LoadPhase) => void, limitMs = LOAD_LIMIT_MS): LoadWatch {
  let phase: LoadPhase = 'loading'
  let stopped = false
  const move = (to: LoadPhase) => {
    clearTimeout(limit)
    if (stopped || phase === to) return
    phase = to
    report(to)
  }
  const limit = setTimeout(() => move('failed'), limitMs)
  return {
    loaded: () => move('loaded'),
    failed: () => move('failed'),
    stop: () => {
      stopped = true
      clearTimeout(limit)
    },
  }
}

/** Where the item with this id has got to, and the handlers that tell it.
 *  Another id starts over. */
export function useLoad(id: string): { phase: LoadPhase; onLoad: () => void; onError: () => void } {
  const [at, setAt] = useState<{ id: string; phase: LoadPhase }>({ id, phase: 'loading' })
  const watch = useRef<LoadWatch | null>(null)
  // Before paint, so a load out of the cache finds the watch already there.
  useLayoutEffect(() => {
    setAt({ id, phase: 'loading' })
    const started = watchLoad((phase) => setAt({ id, phase }))
    watch.current = started
    return started.stop
  }, [id])
  return {
    phase: at.id === id ? at.phase : 'loading',
    onLoad: useCallback(() => watch.current?.loaded(), []),
    onError: useCallback(() => watch.current?.failed(), []),
  }
}

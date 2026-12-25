import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LOAD_LIMIT_MS, watchLoad, type LoadPhase } from '@/lightbox/load.ts'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function watched() {
  const seen: LoadPhase[] = []
  return { seen, watch: watchLoad((phase) => seen.push(phase)) }
}

describe('watchLoad', () => {
  it('reports a load, and no failure once the limit passes', () => {
    const { seen, watch } = watched()
    watch.loaded()
    vi.advanceTimersByTime(LOAD_LIMIT_MS * 2)
    expect(seen).toEqual(['loaded'])
  })

  it('reports an error at once', () => {
    const { seen, watch } = watched()
    watch.failed()
    expect(seen).toEqual(['failed'])
  })

  it('fails what never answers, at the limit and not before', () => {
    const { seen } = watched()
    vi.advanceTimersByTime(LOAD_LIMIT_MS - 1)
    expect(seen).toEqual([])
    vi.advanceTimersByTime(1)
    expect(seen).toEqual(['failed'])
  })

  it('shows an item that arrives after the limit', () => {
    const { seen, watch } = watched()
    vi.advanceTimersByTime(LOAD_LIMIT_MS)
    watch.loaded()
    expect(seen).toEqual(['failed', 'loaded'])
  })

  it('reports an error in a picture swapped in later, and its recovery', () => {
    const { seen, watch } = watched()
    watch.loaded()
    watch.loaded()
    watch.failed()
    watch.loaded()
    expect(seen).toEqual(['loaded', 'failed', 'loaded'])
  })

  it('says nothing once stopped', () => {
    const { seen, watch } = watched()
    watch.stop()
    watch.loaded()
    vi.advanceTimersByTime(LOAD_LIMIT_MS * 2)
    expect(seen).toEqual([])
    expect(vi.getTimerCount()).toBe(0)
  })
})

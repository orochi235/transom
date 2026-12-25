/** What a lightbox shows before its item has loaded. A string render, for the reason
 *  `Lightbox.group.test.tsx` gives; what moves it on from there is in `load.test.ts`. */
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import type { WallItem } from '@shared/protocol.ts'

beforeAll(() => {
  Object.assign(globalThis, { window: { innerWidth: 1200, innerHeight: 800, screen: {} } })
})

const item = (kind: WallItem['kind'], name: string): WallItem => ({
  id: 'a',
  kind,
  url: '/img/a',
  origUrl: '/orig/a',
  zone: 'transom',
  name,
  path: `/transom/inbox/z/${name}`,
  bornAt: 1000,
  w: 480,
  h: 320,
})

async function open(of: WallItem) {
  const { Lightbox } = await import('@/Lightbox.tsx')
  return renderToStaticMarkup(
    <Lightbox
      item={of}
      now={2000}
      quietMs={0}
      closing={false}
      onClose={() => {}}
      onAnswer={() => {}}
      onDismiss={() => {}}
    />,
  )
}

describe('a lightbox that has just opened', () => {
  it('shows a spinner over a page', async () => {
    const html = await open(item('page', 'report.html'))
    expect(html).toContain('role="status" aria-label="Loading page"')
    expect(html.indexOf('lightbox__spinner')).toBeGreaterThan(html.indexOf('</iframe>'))
  })

  it('shows a spinner for a picture', async () => {
    expect(await open(item(undefined, 'a.png'))).toContain('role="status" aria-label="Loading picture"')
  })
})

describe('Loading', () => {
  it('says what has not loaded, and gives way to what has', async () => {
    const { Loading } = await import('@/lightbox/Loading.tsx')
    const failed = renderToStaticMarkup(<Loading phase="failed" what="page" />)
    expect(failed).toContain('role="alert"')
    expect(failed).toContain('this page has not loaded')
    expect(failed).not.toContain('lightbox__spinner')
    expect(renderToStaticMarkup(<Loading phase="loaded" what="page" />)).toBe('')
  })
})

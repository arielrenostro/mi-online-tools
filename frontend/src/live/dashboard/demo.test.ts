import { describe, expect, it } from 'vitest'
import { DISPLAY_SIGNAL_DEFS } from '@/signals/signalRegistry'
import { createPreviewFeed, previewFrame } from './demo'

describe('demonstração da prévia', () => {
  it('cobre todos os sinais oferecidos', () => {
    for (const def of DISPLAY_SIGNAL_DEFS) expect(Number.isFinite(previewFrame(1234)[def.name]), def.name).toBe(true)
  })
  it('já nasce com histórico', () => {
    const feed = createPreviewFeed(100_000)
    expect(feed.history().length).toBeGreaterThan(100)
    expect(feed.values()).not.toBeNull()
  })
})

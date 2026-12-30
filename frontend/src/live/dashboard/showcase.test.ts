import { describe, expect, it } from 'vitest'
import { SIGNAL_MAP } from '@/signals/signalRegistry'
import { createDemoFeeds, demoFrame } from './demo'
import { SHOWCASE_SECTIONS, SHOWCASE_SIZES } from './showcase'

const widgets = SHOWCASE_SECTIONS.flatMap(s => s.docs.flatMap(d => d.doc.widgets))

describe('showcase', () => {
  it('cada tipo de widget aparece nos cinco tamanhos', () => {
    expect(SHOWCASE_SECTIONS).toHaveLength(5)
    for (const section of SHOWCASE_SECTIONS) {
      const sizes = section.docs.flatMap(d => d.doc.widgets.map(w => `${w.colSpan}x${w.rowSpan}`))
      for (const [c, r] of SHOWCASE_SIZES) expect(sizes).toContain(`${c}x${r}`)
    }
  })

  it('nada passa da grade nem se sobrepõe, e os sinais existem', () => {
    for (const { doc } of SHOWCASE_SECTIONS.flatMap(s => s.docs)) {
      const cells = doc.widgets.flatMap(w => Array.from({ length: w.colSpan * w.rowSpan }, (_, i) =>
        `${w.col + (i % w.colSpan)},${w.row + Math.floor(i / w.colSpan)}`))
      expect(new Set(cells).size).toBe(cells.length)
      for (const w of doc.widgets) {
        expect(w.col + w.colSpan).toBeLessThanOrEqual(doc.columns)
        expect(w.row + w.rowSpan).toBeLessThanOrEqual(doc.rows)
      }
    }
    for (const signal of widgets.flatMap(w => w.signals)) {
      expect(SIGNAL_MAP.has(signal)).toBe(true)
      expect(demoFrame(0)).toHaveProperty([signal])
    }
  })

  it('a demonstração varia, tem uma lacuna no histórico e uma fonte sem dados', () => {
    expect(demoFrame(5000)).not.toEqual(demoFrame(0))
    const feeds = createDemoFeeds(60_000)
    const times = feeds.live.history().map(r => r.t)
    expect(Math.max(...times.slice(1).map((t, i) => t - times[i]))).toBeGreaterThan(2000)
    expect(feeds.alert.flags().size).toBeGreaterThan(0)
    expect(feeds.empty.values()).toBeNull()
  })
})

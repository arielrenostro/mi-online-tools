import { describe, expect, it } from 'vitest'
import { createFeed } from './feed'
import type { WidgetDoc } from './model'
import { readWidget, signalLabel } from './reading'

const widget = (type: WidgetDoc['type'], signal: string, options: WidgetDoc['options'] = {}): WidgetDoc =>
  ({ id: 'w', type, col: 0, row: 0, colSpan: 1, rowSpan: 1, signals: [signal], options })
const feedWith = (values: Record<string, number>) => {
  const feed = createFeed(r => r)
  feed.push({ timestamp_ms: 0, ...values }, 0)
  return feed
}

describe('readWidget', () => {
  it('sinal ausente ou desconhecido fica sem dados', () => {
    expect(readWidget(widget('NUMERIC', 'RPM'), feedWith({ MAP: 1 }), {})).toMatchObject({ text: '--', state: 'nodata', fraction: null })
    expect(readWidget(widget('GAUGE', 'Nada'), feedWith({ Nada: 3 }), {})).toMatchObject({ text: '--', state: 'nodata', fraction: null })
  })

  it('limite e marca de alarme pintam valor, gauge e barra; o indicador só olha a marca', () => {
    const feed = feedWith({ RPM: 6000 })
    expect(readWidget(widget('BAR', 'RPM', { redlineMax: 6000 }), feed, {}).state).toBe('alarm')
    expect(readWidget(widget('INDICATOR', 'RPM', { redlineMax: 6000 }), feed, {}).state).toBe('normal')
    feed.setFlags(['RPM'])
    expect(readWidget(widget('INDICATOR', 'RPM'), feed, {}).state).toBe('alarm')
  })

  it('posição, extremos e zonas na faixa do widget', () => {
    const feed = feedWith({ RPM: 1000 })
    feed.push({ timestamp_ms: 0, RPM: 3500 }, 100)
    expect(readWidget(widget('GAUGE', 'RPM', { redlineMin: 700, showPeak: true }), feed, {}))
      .toMatchObject({ text: '3500', fraction: 0.5, zones: { lowEnd: 0.1 }, peaks: { min: 1000 / 7000, max: 0.5, minText: '1000', maxText: '3500' } })
  })

  it('rótulo com unidade', () => {
    expect(signalLabel('MAP')).toBe('MAP · kPa')
    expect(signalLabel('RPM')).toBe('RPM')
    expect(signalLabel('Nada')).toBe('Nada')
  })
})

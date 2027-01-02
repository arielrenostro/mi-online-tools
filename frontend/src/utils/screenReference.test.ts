import { describe, expect, it } from 'vitest'
import { screenReference } from './screenReference'
import type { SettingsReference } from '@/types/map'

const file: SettingsReference = {
  values: { fuel: {}, start: {} }, lines: {},
  origins: { fuel: { kind: 'file', fileName: 'a.csv', importedAt: 1 }, start: { kind: 'file', fileName: 'b.csv', importedAt: 2 } },
}
const ecu: SettingsReference = { values: { start: {} }, lines: {}, origins: { start: { kind: 'ecu', readAt: 3 } } }

describe('referência da tela de ajustes', () => {
  it('parcial: a escolhida vale se tiver qualquer grupo', () => {
    const r = screenReference(['fuel', 'start'], file, ecu, 'ecu')
    expect(r.source).toBe('ecu')
    expect(r.available).toEqual({ file: true, ecu: true })
    expect(r.origin).toEqual(ecu.origins.start)
  })

  it('mostra a origem mais recente', () => {
    expect(screenReference(['fuel', 'start'], file, ecu, 'file').origin).toEqual(file.origins.start)
  })

  it('sem nada carregado', () => {
    expect(screenReference(['fuel'], null, null, 'ecu')).toEqual({ source: null, available: { file: false, ecu: false }, origin: undefined })
  })
})

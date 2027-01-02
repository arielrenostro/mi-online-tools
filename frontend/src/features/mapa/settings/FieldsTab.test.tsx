import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { FIELD, groupFields } from '@/utils/mapSettings'
import type { SettingsGroupId } from '@/types/map'
import { FieldsTab, type FieldsGroup } from './FieldsTab'

const LINES: Record<string, number[]> = {
  '#X02': [940, 670, 6, 0, 117, 8000, 6100, 6300, 5, 2000, 1750, 0, 1960, 2, 100, 2],
  '#G02': [20, 39, 57, 75, 95, 0, 0, 0, 100, 100, 100, 100, 100, 100, 0, 0],
  '#X05': [281, 3266, 20, 300, 281, 3265, 20, 250, 140, 4, 1500, 5000, 50, 400, 100, 0],
}
let editing = true

// O render estático não vê o estado dos stores: os ajustes vêm prontos e a barra fica de fora.
vi.mock('./useSettings', () => ({
  useSettings: (group: SettingsGroupId) => ({
    values: Object.fromEntries(groupFields(group).map(f => [f.key, LINES[FIELD[f.key].line][f.pos - 1]])),
    reference: null, source: null, available: { file: false, ecu: false }, origin: undefined,
    editing, issues: {}, set: () => {},
  }),
}))
vi.mock('./SettingsTab', () => ({
  Block: ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2>{title}</h2>{children}</section>,
  SettingsTab: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

const render = (group: FieldsGroup) => renderToStaticMarkup(<FieldsTab group={group} />)
const values = (html: string) => [...html.matchAll(/<input[^>]*value="([^"]*)"/g)].map(m => m[1])

describe('seções de campos', () => {
  it('Combustível', () => {
    const html = render('fuel')
    expect(values(html)).toEqual(['9400', '6', '0', '2000', '1750'])
    expect(html).toContain('Injeção')
    expect(html).toContain('Cut off')
    expect(html).toContain('aria-label="Aumentar Pulso base"')
  })

  it('Partida', () => {
    const html = render('start')
    expect(values(html)).toEqual(['6700', '8000'])
    expect(html).toContain('aria-label="Aumentar Pulso de partida"')
    expect(html).toContain('aria-label="Aumentar Dwell adicional"')
  })

  it('Sensores: as escolhas são listas', () => {
    const html = render('sensors')
    expect(values(html)).toEqual(['117'])
    expect(html.match(/<select/g)).toHaveLength(2)
    expect(html).toContain('<option value="0" selected="">Negativo</option>')
    expect(html.match(/Semi Sequencial/g)).toHaveLength(1)
  })

  it('Câmbio', () => {
    const html = render('other')
    expect(values(html)).toEqual(['1960', '20', '39', '57', '75', '95', '0'])
    expect(html).toContain('Vel @ 3000 RPM')
    expect(html).toContain('aria-label="6ª marcha (km/h)"')
  })

  it('todo campo de número tem − e +', () => {
    for (const group of ['fuel', 'start', 'sensors', 'other'] as const) {
      const html = render(group)
      expect(html.match(/aria-label="Aumentar/g)).toHaveLength(values(html).length)
    }
  })

  it('sem edição os botões do pulso ficam desligados', () => {
    editing = false
    expect(render('fuel')).toMatch(/aria-label="Aumentar Pulso base" disabled=""/)
    editing = true
  })
})

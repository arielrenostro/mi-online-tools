import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import { FIELD, groupFields, groupsFromLines, linesFromCsv } from '@/utils/mapSettings'
import type { SettingsGroupId } from '@/types/map'
import { BoostControlTab } from './BoostControlTab'
import { BoostOverTab } from './BoostOverTab'
import { BoostTargetTab } from './BoostTargetTab'

vi.mock('@/persistence/mapPersistence', () => ({ updateEditSettings: vi.fn(), saveMap: vi.fn() }))
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })

// O gráfico 3D não carrega sem navegador.
vi.mock('@/components/MapChart', () => ({ default: () => <div>gráfico</div> }))

const groups = vi.hoisted(() => ({ values: {} as Record<string, Record<string, number>> }))
Object.assign(groups.values, groupsFromLines(linesFromCsv(demoMap.split('\n'))))

// O render estático não vê o estado dos stores: os ajustes vêm prontos e a barra fica de fora.
vi.mock('../settings/useSettings', () => ({
  useSettings: (group: SettingsGroupId) => ({
    values: groups.values[group],
    reference: null, source: null, available: { file: false, ecu: false }, origin: undefined,
    issues: {}, set: () => {}, setMany: () => {},
  }),
}))
vi.mock('../settings/SettingsTab', () => {
  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2>{title}</h2>{children}</section>
  return { Block: Section, CurveSection: Section, SettingsTab: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }
})

const inputs = (html: string) => [...html.matchAll(/<input[^>]*value="([^"]*)"/g)].map(m => m[1])

describe('Pressão alvo', () => {
  it('tem as seis marchas, as 16 colunas numeradas e o nada de overboost', () => {
    const html = renderToStaticMarkup(<BoostTargetTab />)
    expect(html.match(/<tr>/g)).toHaveLength(7)
    expect(html).toContain('Mar↓ / Pto→')
    expect(html.indexOf('>6ª<')).toBeLessThan(html.indexOf('>N + 1ª<'))
    expect(html).not.toContain('Overboost')
    expect(html).toContain('Comparar com a referência')
    // A mesma tabela com gráfico dos mapas 16×16.
    expect(html).toContain('gráfico')
    expect(html).toContain('Mapa em edição')
  })
})

describe('Overboost', () => {
  it('tem o percentual de cada marcha e a pressão de overboost', () => {
    const html = renderToStaticMarkup(<BoostOverTab />)
    expect(inputs(html)).toEqual(Array(6).fill('100'))
    expect(html).toContain('Pressão overboost')
    expect(html).toContain('>9999<')
  })
})

describe('Controle', () => {
  it('mostra o mapa de exemplo e o aviso da N75', () => {
    const html = renderToStaticMarkup(<BoostControlTab />)
    expect(inputs(html)).toEqual(['170', '27', '80', '15', '100'])
    expect(html).toContain('<option value="4" selected="">12,5</option>')
    expect(html).toContain('N75 abre 100%')
    expect(groupFields('boostControl').map(f => FIELD[f.key].label)).toContain('Máx. Ação de I')
  })
})

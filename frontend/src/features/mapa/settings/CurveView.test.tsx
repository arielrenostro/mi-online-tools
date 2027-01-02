import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import { ItemMenu } from '@/components/ui/ItemMenu'
import { useMapStore } from '@/store/mapStore'
import { interpolateVertical } from '@/utils/mapEditOps'
import { curveValueKey, curveXKey, groupsFromLines, linesFromCsv, rpmCurveKey } from '@/utils/mapSettings'
import { CurveView, curvePatch } from './CurveView'
import type { Settings } from './useSettings'

vi.mock('@/persistence/mapPersistence', () => ({ updateEditSettings: vi.fn(), saveMap: vi.fn() }))
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })

const values = groupsFromLines(linesFromCsv(demoMap.split('\n'))).fuelClt!
const keys = (of: typeof curveValueKey) => Array.from({ length: 8 }, (_, i) => of('fuelClt', i))
const yKeys = keys(curveValueKey), xKeys = keys(curveXKey)
const edited = () => useMapStore.getState().editSettings.fuelClt!

describe('curva', () => {
  beforeEach(() => { useMapStore.setState({ editSettings: { fuelClt: { ...values } }, settingsHistory: {}, settingsFuture: {} }) })

  it('interpola só a coluna selecionada, num passo de desfazer', () => {
    const cells = yKeys.map((k, i) => [values[xKeys[i]], values[k]])
    const changes = interpolateVertical(cells, { r0: 0, r1: 4, c0: 1, c1: 1 })
    useMapStore.getState().updateSettings('fuelClt', curvePatch(changes, [xKeys, yKeys]))

    expect(yKeys.slice(0, 5).map(k => edited()[k])).toEqual([135, 127, 120, 112, 104])
    expect(xKeys.map(k => edited()[k])).toEqual(xKeys.map(k => values[k]))
    useMapStore.getState().undoSettings('fuelClt')
    expect(edited()).toEqual(values)
  })

  it('desenha 8 linhas com eixo e valor e as ações das tabelas de mapa', () => {
    const settings: Settings = {
      values, reference: null, source: null, available: { file: false, ecu: false }, origin: undefined,
      issues: {}, loaded: true, set: () => {}, setMany: () => {},
    }
    const html = renderToStaticMarkup(createElement(CurveView, {
      settings, title: 't', xLabel: 'CLT (°C)', yLabel: 'Percentual (%)', yName: 'Percentual (%)', xKeys, yKeys,
    }))
    expect(html.match(/<tr>/g)).toHaveLength(9) // cabeçalho e 8 pontos
    expect(html).toContain('Interpolar vertical (V)')
    expect(html).toContain('Interpolar horizontal (H)')
    expect(html).toContain('CLT (°C)')
  })
})

describe('curva com eixo fixo', () => {
  it('o eixo não vira campo', () => {
    const pressures = Array.from({ length: 16 }, (_, i) => rpmCurveKey('boostNormal', i))
    expect(curvePatch([{ row: 0, col: 0, value: 500 }], [[], pressures])).toEqual({})
  })
})

describe('menu de itens', () => {
  it('lista cada item com o nome e marca o aberto', () => {
    const items = ['/a', '/a/b'].map(to => ({ to, label: `item ${to}`, thumbnail: null }))
    const html = renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: ['/a/b'] }, createElement(ItemMenu, { items, label: 'Itens' })),
    )
    expect(html).toContain('item /a')
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })
})

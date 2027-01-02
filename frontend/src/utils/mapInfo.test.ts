import { describe, it, expect } from 'vitest'
import { sharedOrigin, summarizeMap } from './mapInfo'
import type { MapModel } from '@/types/map'

type FullMap = MapModel & { cells: number[][]; ignitionCells: number[][]; lambdaCells: number[][] }

function makeMap(rpm = [1000, 2000, 3000], map = [40, 20]): FullMap {
  const grid = (v: number) => map.map(() => rpm.map(() => v))
  return {
    name: 'a.csv', rawLines: [], rpmBreakpoints: rpm, mapBreakpoints: map,
    cells: grid(100), ignitionCells: grid(10), lambdaCells: grid(1000), origins: {},
  }
}


describe('summarizeMap', () => {
  const origin = { kind: 'ecu' as const, readAt: 5 }
  const none = { ve: null, ignition: null, lambda: null }

  it('só lido da ECU: nada em edição e sem grade', () => {
    const ecu = { ...makeMap(), origins: { ve: origin } }
    const info = summarizeMap(null, ecu, null, none)
    expect(info.grid).toBeNull()
    expect(info.tables.ve).toEqual({ file: null, ecu: { at: 5 }, editing: false })
  })

  it('grade e faixas são as da edição', () => {
    const m = makeMap()
    const info = summarizeMap(null, null, m, { ...none, ve: m.cells })
    expect(info.grid!.rpmCount).toBe(m.rpmBreakpoints.length)
    expect(info.grid!.mapMax).toBe(Math.max(...m.mapBreakpoints))
    expect(info.tables.ve!.editing).toBe(true)
  })
})

describe('sharedOrigin', () => {
  const none = { ve: null, ignition: null, lambda: null }
  const at = (readAt: number) => ({ kind: 'ecu' as const, readAt })
  const info = (origins: MapModel['origins']) => summarizeMap(null, { ...makeMap(), origins }, null, none).tables

  it('uma origem só, várias ou nenhuma', () => {
    expect(sharedOrigin(info({ ve: at(1), ignition: at(1) }), 'ecu')).toEqual({ at: 1 })
    expect(sharedOrigin(info({ ve: at(1), ignition: at(2) }), 'ecu')).toBe('mixed')
    expect(sharedOrigin(info({}), 'ecu')).toBeNull()
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/persistence/localStorage', () => ({ lsSet: vi.fn(() => true), lsGet: vi.fn(() => null), lsClear: vi.fn() }))

import { DEFAULT_DASHBOARDS } from '@/live/dashboard/defaults'
import { DASHBOARDS_KEY, selectDashboards, useDashboardStore } from './dashboardStore'
import { lsSet } from '@/persistence/localStorage'

const s = () => useDashboardStore.getState()

beforeEach(() => {
  useDashboardStore.setState({ graphWindowSeconds: 30, active: {}, dashboards: null })
  vi.mocked(lsSet).mockClear()
})

describe('dashboardStore', () => {
  it('janela de 30 s por padrão, limitada a 10–120', () => {
    expect(s().graphWindowSeconds).toBe(30)
    s().setGraphWindowSeconds(500)
    expect(s().graphWindowSeconds).toBe(120)
    s().setGraphWindowSeconds(3)
    expect(s().graphWindowSeconds).toBe(10)
    s().setGraphWindowSeconds(45.6)
    expect(s().graphWindowSeconds).toBe(46)
  })

  it('lembra o painel ativo por orientação', () => {
    s().setActive('PORTRAIT', 'graficos-p')
    expect(s().active).toEqual({ PORTRAIT: 'graficos-p' })
    expect(lsSet).toHaveBeenLastCalledWith(DASHBOARDS_KEY, { graphWindowSeconds: 30, active: { PORTRAIT: 'graficos-p' } })
  })

  it('ignora o que está salvo errado', () => {
    for (const saved of [null, 'x', { graphWindowSeconds: 'a', active: 7 }, { active: { PORTRAIT: 3 } }]) {
      s().hydrate(saved)
      expect(s()).toMatchObject({ graphWindowSeconds: 30, active: {} })
    }
    s().hydrate({ graphWindowSeconds: 60, active: { LANDSCAPE: 'valores-l' } })
    expect(s()).toMatchObject({ graphWindowSeconds: 60, active: { LANDSCAPE: 'valores-l' } })
  })

  it('sem mudança valem os padrões, e eles não são gravados', () => {
    expect(selectDashboards(s())).toBe(DEFAULT_DASHBOARDS)
    s().setGraphWindowSeconds(40)
    expect(vi.mocked(lsSet).mock.lastCall![1]).not.toHaveProperty('dashboards')
  })

  it('criar grava a lista inteira e torna o novo ativo', () => {
    const id = s().create('', 'PORTRAIT')
    expect(s().dashboards).toHaveLength(7)
    expect(s().active.PORTRAIT).toBe(id)
    expect(vi.mocked(lsSet).mock.lastCall![1]).toMatchObject({ dashboards: s().dashboards, active: { PORTRAIT: id } })
  })

  it('renomeia, reordena e salva', () => {
    s().rename('valores-p', 'Rua')
    s().move('valores-p', 1)
    expect(selectDashboards(s()).slice(0, 2).map(d => d.name)).toEqual(['Instrumentos', 'Rua'])
    expect(s().save({ ...DEFAULT_DASHBOARDS[0], columns: 3 })).toBe(true)
    expect(selectDashboards(s()).find(d => d.id === 'valores-p')!.columns).toBe(3)
  })

  it('apagados todos, os padrões não voltam', () => {
    for (const { id } of DEFAULT_DASHBOARDS) s().remove(id)
    expect(selectDashboards(s())).toEqual([])
    s().hydrate({ dashboards: [] })
    expect(selectDashboards(s())).toEqual([])
    s().hydrate({ dashboards: 'x' })
    expect(s().dashboards).toBeNull()
    s().hydrate({})
    expect(s().dashboards).toBeNull()
  })

  it('se a gravação falha, nada muda', () => {
    vi.mocked(lsSet).mockReturnValueOnce(false)
    expect(s().save({ ...DEFAULT_DASHBOARDS[0], name: 'X' })).toBe(false)
    expect(s().dashboards).toBeNull()
  })
})

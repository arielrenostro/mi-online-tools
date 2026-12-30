import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/persistence/localStorage', () => ({ lsSet: vi.fn(() => true), lsGet: vi.fn(() => null), lsClear: vi.fn() }))

import { DEFAULT_DASHBOARDS } from '@/live/dashboard/defaults'
import { DASHBOARDS_KEY, isOriginal, selectDashboards, useDashboardStore } from './dashboardStore'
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
    s().setActive('PORTRAIT', 'acerto-p')
    expect(s().active).toEqual({ PORTRAIT: 'acerto-p' })
    expect(lsSet).toHaveBeenLastCalledWith(DASHBOARDS_KEY, { graphWindowSeconds: 30, active: { PORTRAIT: 'acerto-p' } })
  })

  it('ignora o que está salvo errado', () => {
    for (const saved of [null, 'x', { graphWindowSeconds: 'a', active: 7 }, { active: { PORTRAIT: 3 } }]) {
      s().hydrate(saved)
      expect(s()).toMatchObject({ graphWindowSeconds: 30, active: {} })
    }
    s().hydrate({ graphWindowSeconds: 60, active: { LANDSCAPE: 'rua-l' } })
    expect(s()).toMatchObject({ graphWindowSeconds: 60, active: { LANDSCAPE: 'rua-l' } })
  })

  it('sem mudança valem os padrões, e eles não são gravados', () => {
    expect(selectDashboards(s())).toBe(DEFAULT_DASHBOARDS)
    s().setGraphWindowSeconds(40)
    expect(vi.mocked(lsSet).mock.lastCall![1]).not.toHaveProperty('dashboards')
  })

  it('criar grava a lista inteira e torna o novo ativo', () => {
    const id = s().create('', 'PORTRAIT')
    expect(s().dashboards).toHaveLength(11)
    expect(s().active.PORTRAIT).toBe(id)
    expect(vi.mocked(lsSet).mock.lastCall![1]).toMatchObject({ dashboards: s().dashboards, active: { PORTRAIT: id } })
  })

  it('renomeia, reordena e salva', () => {
    s().rename('rua-p', 'Pista')
    s().move('rua-p', 1)
    expect(selectDashboards(s()).slice(0, 2).map(d => d.name)).toEqual(['Monitor', 'Pista'])
    expect(s().save({ ...DEFAULT_DASHBOARDS[0], columns: 3 })).toBe(true)
    expect(selectDashboards(s()).find(d => d.id === 'rua-p')!.columns).toBe(3)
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

  it('restaurar um padrão mexido volta o original no mesmo lugar', () => {
    s().rename('rua-p', 'Pista')
    s().move('rua-p', 1)
    expect(s().restore('rua-p')).toBe(true)
    expect(selectDashboards(s()).slice(0, 2).map(d => d.name)).toEqual(['Monitor', 'Rua'])
    expect(selectDashboards(s())[1]).toEqual(DEFAULT_DASHBOARDS[0])
  })

  it('restaurar um padrão apagado o acrescenta no fim; id que não é padrão não faz nada', () => {
    s().remove('rua-p')
    expect(s().restore('rua-p')).toBe(true)
    expect(selectDashboards(s()).slice(-1)[0]).toEqual(DEFAULT_DASHBOARDS[0])
    const before = s().dashboards
    expect(s().restore('painel-x')).toBe(false)
    expect(s().dashboards).toBe(before)
  })

  it('restaurar um padrão intocado não grava nada, e os padrões seguem acompanhando o app', () => {
    expect(s().restore('rua-p')).toBe(true)
    expect(s().dashboards).toBeNull()
    expect(lsSet).not.toHaveBeenCalled()
    s().rename('monitor-p', 'X')
    s().hydrate({ dashboards: JSON.parse(JSON.stringify(s().dashboards)) })
    vi.mocked(lsSet).mockClear()
    expect(isOriginal(selectDashboards(s())[0])).toBe(true)
    expect(isOriginal(selectDashboards(s())[1])).toBe(false)
    expect(s().restore('rua-p')).toBe(true)
    expect(lsSet).not.toHaveBeenCalled()
  })

  it('se a gravação falha, nada muda', () => {
    vi.mocked(lsSet).mockReturnValueOnce(false)
    expect(s().save({ ...DEFAULT_DASHBOARDS[0], name: 'X' })).toBe(false)
    expect(s().dashboards).toBeNull()
  })
})

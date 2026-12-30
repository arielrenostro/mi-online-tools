import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/persistence/localStorage', () => ({ lsSet: vi.fn(), lsGet: vi.fn(() => null), lsClear: vi.fn() }))

import { DASHBOARDS_KEY, useDashboardStore } from './dashboardStore'
import { lsSet } from '@/persistence/localStorage'

const s = () => useDashboardStore.getState()

beforeEach(() => {
  useDashboardStore.setState({ graphWindowSeconds: 30, active: {} })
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
})

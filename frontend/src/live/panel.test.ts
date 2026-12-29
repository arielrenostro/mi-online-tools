import { describe, expect, it } from 'vitest'
import { PANEL_SIGNALS, panelValue } from './panel'

describe('painel', () => {
  it('mostra os 11 sinais sem a unidade, com a precisão da lista', () => {
    const sample = [3450, 145, -5, 0.852, 0.85, 2, 12, 88, 42, 14.1, 3.2]
    expect(PANEL_SIGNALS.map((p, i) => [p.def.name, panelValue(p.def, sample[i])])).toEqual([
      ['RPM', '3450'], ['MAP', '145'], ['Boost', '-5'], ['Lambda 1', '0.852'], ['Lambda Target', '0.850'],
      ['Lambda Corr', '+2.0'], ['Ign. Adv.', '12.0'], ['CLT', '88'], ['IAT', '42'],
      ['Batt Volt.', '14.1'], ['Pressão Óleo', '3.20'],
    ])
  })
})

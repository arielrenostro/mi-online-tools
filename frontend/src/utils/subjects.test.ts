import { describe, expect, it } from 'vitest'
import { itemFromPath, itemRoute } from './subjects'
import { undoTargetForPath } from './undoTarget'

describe('itens de Combustível e Ignição', () => {
  it('reconhece o item do caminho', () => {
    expect(itemFromPath('/mapa/ve')?.item.label).toBe('Mapa VE')
    expect(itemFromPath('/mapa/ve/tempo-morto')?.item.curve).toBe('deadTime')
    expect(itemFromPath('/mapa/ignition/dwell')?.item.curve).toBe('dwell')
    expect(itemFromPath('/mapa/ignition/partida')).toBeNull()
    expect(itemFromPath('/mapa/lambda')).toBeNull()
  })

  it('reabre o último item, ou o mapa', () => {
    expect(itemRoute('ignition', 'iat')).toBe('ignition/iat')
    expect(itemRoute('ve', '')).toBe('ve')
    expect(itemRoute('ve', 'sumiu')).toBe('ve')
  })

  it('Boost é um assunto sem mapa: o primeiro item também é um grupo', () => {
    expect(itemFromPath('/mapa/boost')?.item.boost).toBe('boostTarget')
    expect(itemRoute('boost', 'controle')).toBe('boost/controle')
    expect(itemFromPath('/mapa/boost/overboost')?.item.boost).toBe('boostOver')
    expect(undoTargetForPath('/mapa/boost')).toBe('boostTarget')
    expect(undoTargetForPath('/mapa/boost/rotacao')).toBe('boostRpm')
  })

  it('o atalho de desfazer age no item em exibição', () => {
    expect(undoTargetForPath('/mapa/ve')).toBe('ve')
    expect(undoTargetForPath('/mapa/ve/clt')).toBe('fuelClt')
    expect(undoTargetForPath('/mapa/ignition/clt/')).toBe('ignClt')
  })
})

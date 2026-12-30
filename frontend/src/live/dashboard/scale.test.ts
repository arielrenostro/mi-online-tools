import { describe, expect, it } from 'vitest'
import { atLimit, fraction, limitZones, valueText, widgetRange } from './scale'

describe('scale', () => {
  it('faixa: opção do widget, depois Ajustes, depois o padrão do sinal', () => {
    expect(widgetRange('RPM', { max: 8000 }, { RPM: { min: 500, max: 6000 } })).toEqual({ min: 500, max: 8000 })
    expect(widgetRange('RPM', {}, {})).toEqual({ min: 0, max: 7000 })
    expect(widgetRange('Nada', {}, {})).toEqual({ min: 0, max: 100 })
  })

  it('o desenho para nos extremos e faixa degenerada vale 0', () => {
    expect(fraction(3500, { min: 0, max: 7000 })).toBe(0.5)
    expect(fraction(9000, { min: 0, max: 7000 })).toBe(1)
    expect(fraction(-1, { min: 0, max: 7000 })).toBe(0)
    expect(fraction(5, { min: 10, max: 10 })).toBe(0)
  })

  it('zonas de limite independentes', () => {
    expect(limitZones({ min: 0, max: 100 }, undefined, 80)).toEqual({ highStart: 0.8 })
    expect(limitZones({ min: 0, max: 100 }, 20)).toEqual({ lowEnd: 0.2 })
    expect(limitZones({ min: 0, max: 100 })).toEqual({})
  })

  it('alerta no limite ou além dele', () => {
    expect(atLimit(80, undefined, 80)).toBe(true)
    expect(atLimit(20, 20, 80)).toBe(true)
    expect(atLimit(50, 20, 80)).toBe(false)
    expect(atLimit(50)).toBe(false)
  })

  it('texto do valor sem unidade, com casas próprias e sem dados', () => {
    expect(valueText('MAP', 101)).toBe('101')
    expect(valueText('Lambda Loop', 1)).toBe('CL')
    expect(valueText('Lambda 1', 0.98765, 1)).toBe('1.0')
    expect(valueText('Nada', 3)).toBe('--')
    expect(valueText('RPM', undefined)).toBe('--')
  })
})

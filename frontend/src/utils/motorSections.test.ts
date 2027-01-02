import { describe, expect, it } from 'vitest'
import { MOTOR_GROUP_IDS } from './mapSettings'
import { MOTOR_SECTIONS, sectionFromPath } from './motorSections'

describe('seções de ajustes do motor', () => {
  it('uma por grupo, na mesma ordem', () => {
    expect(Object.values(MOTOR_SECTIONS)).toEqual(MOTOR_GROUP_IDS)
  })

  it('lê a seção do caminho', () => {
    expect(sectionFromPath('/mapa/motor/sensores')).toBe('sensores')
    expect(sectionFromPath('/mapa/motor')).toBeNull()
    expect(sectionFromPath('/mapa/motor/nada')).toBeNull()
    expect(sectionFromPath('/mapa/ve')).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { ALARMS_PATH, alarmPath, destinationFor, editPath, MANAGE_PATH, navTarget, PAINEIS_PATH, screenInfo, telemetryScreenFor } from './navigation'

describe('destinationFor', () => {
  it.each([
    ['/', 'inicio'], ['/telemetria', 'telemetria'], ['/telemetria/paineis', 'telemetria'],
    ['/datalog/xy', 'telemetria'], ['/mapa/ve', 'mapas'], ['/ecu', 'ecu'], ['/settings', 'ajustes'],
  ])('%s pertence a %s', (path, id) => expect(destinationFor(path)).toBe(id))
})

describe('navTarget', () => {
  it('reabre a última tela de Telemetria', () => {
    expect(navTarget('telemetria', '/mapa/ve', 'paineis')).toBe('/telemetria/paineis')
    expect(navTarget('telemetria', '/', 'datalog')).toBe('/datalog')
  })
  it('tocar no destino atual volta à primeira tela', () => {
    expect(navTarget('telemetria', '/telemetria/paineis', 'paineis')).toBe('/telemetria')
    expect(navTarget('telemetria', '/datalog/data', 'datalog')).toBe('/telemetria')
  })
  it('os demais destinos levam à própria raiz', () => {
    expect(navTarget('mapas', '/', 'hub')).toBe('/mapa')
    expect(navTarget('inicio', '/ecu', 'hub')).toBe('/')
  })
})

describe('tela Gravações', () => {
  it('é uma tela interna de Telemetria, lembrada como as outras', () => {
    expect(destinationFor('/telemetria/gravacoes')).toBe('telemetria')
    expect(telemetryScreenFor('/telemetria/gravacoes')).toBe('gravacoes')
    expect(screenInfo('/telemetria/gravacoes')).toEqual({ title: 'Gravações', back: '/telemetria' })
    expect(navTarget('telemetria', '/ecu', 'gravacoes')).toBe('/telemetria/gravacoes')
  })
})

describe('telas', () => {
  it('só as internas têm voltar', () => {
    expect(screenInfo('/telemetria/paineis').back).toBe('/telemetria')
    expect(screenInfo('/datalog/logs').back).toBe('/telemetria')
    for (const path of ['/', '/telemetria', '/mapa/ve', '/ecu', '/settings']) expect(screenInfo(path).back).toBeUndefined()
  })
  it('o showcase é uma tela interna de Ajustes', () => {
    expect(screenInfo('/settings/showcase')).toEqual({ title: 'Showcase', back: '/settings' })
    expect(destinationFor('/settings/showcase')).toBe('ajustes')
  })
  it('fora de Telemetria não há tela a lembrar', () => {
    expect(telemetryScreenFor('/mapa/ve')).toBeNull()
  })
})

describe('edição de painéis', () => {
  it('é de Telemetria e reabre em Painéis', () => {
    expect(destinationFor(MANAGE_PATH)).toBe('telemetria')
    expect(telemetryScreenFor(MANAGE_PATH)).toBe('paineis')
    expect(telemetryScreenFor(editPath('a'))).toBe('paineis')
  })
  it('a lista volta aos Painéis e o editor à lista', () => {
    expect(screenInfo(MANAGE_PATH)).toEqual({ title: 'Editar painéis', back: '/telemetria/paineis' })
    expect(screenInfo(editPath('a'))).toEqual({ title: '', back: MANAGE_PATH })
  })
})

describe('alarmes', () => {
  it('lista e editor são de Telemetria, com o caminho de volta', () => {
    expect(destinationFor(alarmPath('a'))).toBe('telemetria')
    expect(telemetryScreenFor(ALARMS_PATH)).toBe('alarmes')
    expect(telemetryScreenFor(alarmPath('a'))).toBe('alarmes')
    expect(screenInfo(ALARMS_PATH)).toEqual({ title: 'Alarmes', back: '/telemetria' })
    expect(screenInfo(alarmPath('a'))).toEqual({ title: 'Alarme', back: ALARMS_PATH })
  })
  it('a lista volta aos Painéis quando foi aberta por eles', () => {
    expect(screenInfo(ALARMS_PATH, { from: PAINEIS_PATH }).back).toBe(PAINEIS_PATH)
    expect(screenInfo(ALARMS_PATH, null).back).toBe('/telemetria')
    expect(screenInfo(ALARMS_PATH, { from: '/ecu' }).back).toBe('/telemetria')
    expect(screenInfo(alarmPath('a'), { from: PAINEIS_PATH }).back).toBe(ALARMS_PATH)
  })
})

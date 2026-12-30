import { describe, expect, it } from 'vitest'
import type { AlarmDef } from './model'
import { sanitizeAlarms } from './sanitize'

const ok: AlarmDef = { id: 'a', name: 'n', description: 'd', enabled: false, severity: 'CRITICAL', sound: false, durationSeconds: 5,
  conditions: [{ signal: 'CLT', operator: '>', value: 100 }] }
const cond = (over: object) => ({ ...ok, id: 'b', conditions: [{ ...ok.conditions[0], ...over }] })

describe('sanitizeAlarms', () => {
  it('o que não é lista vira lista vazia e um alarme válido passa igual', () => {
    for (const saved of [null, {}, 'x']) expect(sanitizeAlarms(saved)).toEqual([])
    expect(sanitizeAlarms([ok])).toEqual([ok])
  })

  it.each([
    ['sem id', { ...ok, id: undefined }],
    ['id repetido', { ...ok, name: 'outro' }],
    ['sem condições', { ...ok, id: 'b', conditions: [] }],
    ['operador desconhecido', cond({ operator: '~' })],
    ['valor não finito', cond({ value: null })],
    ['sinal vazio', cond({ signal: '' })],
    ['uma condição ruim entre boas', { ...ok, id: 'b', conditions: [ok.conditions[0], { signal: 'RPM' }] }],
    ['que não é objeto', 'x'],
  ])('descarta só o alarme %s', (_, bad) => {
    expect(sanitizeAlarms([ok, bad])).toEqual([ok])
  })

  it('traduz o nome antigo do sinal e completa o que falta', () => {
    const [a] = sanitizeAlarms([{ id: 'x', durationSeconds: -3, conditions: [{ signal: 'Turbo Target', operator: '>', value: 1 }] }])
    expect(a).toEqual({ id: 'x', name: '', description: '', enabled: true, severity: 'WARN', sound: true, durationSeconds: 0,
      conditions: [{ signal: 'Boost Target', operator: '>', value: 1 }] })
  })
})

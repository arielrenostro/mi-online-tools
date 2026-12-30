import { describe, expect, it } from 'vitest'
import { getSignalDef } from '@/signals/signalRegistry'
import { DEFAULT_ALARMS } from './defaults'
import { sanitizeAlarms } from './sanitize'
import { summary } from './summary'

describe('DEFAULT_ALARMS', () => {
  it('são os doze do app Android, com as mesmas condições', () => {
    expect(DEFAULT_ALARMS.map(a => [a.name, summary(a), a.severity])).toEqual([
      ['RPM alto', 'RPM > 6600', 'CRITICAL'],
      ['Bateria baixa', 'Batt Volt. < 12', 'WARN'],
      ['Bateria alta', 'Batt Volt. > 15', 'WARN'],
      ['Mistura pobre', 'Lambda 1 > 1,05 e Lambda Loop ≠ 0 por 10 s', 'WARN'],
      ['Mistura rica', 'Lambda 1 < 0,75 e Lambda Loop ≠ 0 por 2 s', 'WARN'],
      ['Motor quente', 'CLT > 103 e RPM > 700', 'CRITICAL'],
      ['Ar de admissão quente', 'IAT > 80', 'WARN'],
      ['Injeção saturando', 'Inj. Utiliz. > 90', 'WARN'],
      ['Detonação', 'Knock > 0', 'WARN'],
      ['Pressão de óleo baixa', 'Pressão Óleo < 1 e RPM > 700', 'CRITICAL'],
      ['RPM alto com motor frio', 'RPM > 3000 e CLT < 60', 'WARN'],
      ['Aceleração com motor frio', 'Pedal > 60 e CLT < 60', 'WARN'],
    ])
    expect(DEFAULT_ALARMS.slice(-2).map(a => a.description)).toEqual(['O carro está muito frio.', 'O carro está muito frio.'])
  })

  it('usam sinais conhecidos, vêm ligados com som e passam pela limpeza sem mudar', () => {
    for (const alarm of DEFAULT_ALARMS) {
      expect(alarm).toMatchObject({ enabled: true, sound: true })
      for (const c of alarm.conditions) expect(getSignalDef(c.signal)).toBeDefined()
    }
    expect(sanitizeAlarms(DEFAULT_ALARMS)).toEqual(DEFAULT_ALARMS)
  })
})

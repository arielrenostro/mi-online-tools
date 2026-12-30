import type { AlarmDef, Condition, Operator, Severity } from './model'

const when = (signal: string, operator: Operator, value: number): Condition => ({ signal, operator, value })

function alarm(id: string, name: string, severity: Severity, conditions: Condition[], extra: Partial<AlarmDef> = {}): AlarmDef {
  return { id: `padrao-${id}`, name, description: '', enabled: true, severity, sound: true, durationSeconds: 0, conditions, ...extra }
}

const closedLoop = when('Lambda Loop', '≠', 0)
const running = when('RPM', '>', 700)
const cold = when('CLT', '<', 60)
const COLD_TEXT = 'O carro está muito frio.'

/** Os alarmes iniciais do app Android (`VehicleRepository.defaultAlarms()`). */
export const DEFAULT_ALARMS: AlarmDef[] = [
  alarm('rpm-alto', 'RPM alto', 'CRITICAL', [when('RPM', '>', 6600)]),
  alarm('bateria-baixa', 'Bateria baixa', 'WARN', [when('Batt Volt.', '<', 12)]),
  alarm('bateria-alta', 'Bateria alta', 'WARN', [when('Batt Volt.', '>', 15)]),
  alarm('mistura-pobre', 'Mistura pobre', 'WARN', [when('Lambda 1', '>', 1.05), closedLoop], { durationSeconds: 10 }),
  alarm('mistura-rica', 'Mistura rica', 'WARN', [when('Lambda 1', '<', 0.75), closedLoop], { durationSeconds: 2 }),
  alarm('motor-quente', 'Motor quente', 'CRITICAL', [when('CLT', '>', 103), running]),
  alarm('ar-quente', 'Ar de admissão quente', 'WARN', [when('IAT', '>', 80)]),
  alarm('injecao', 'Injeção saturando', 'WARN', [when('Inj. Utiliz.', '>', 90)]),
  alarm('detonacao', 'Detonação', 'WARN', [when('Knock', '>', 0)]),
  alarm('oleo', 'Pressão de óleo baixa', 'CRITICAL', [when('Pressão Óleo', '<', 1), running]),
  alarm('rpm-frio', 'RPM alto com motor frio', 'WARN', [when('RPM', '>', 3000), cold], { description: COLD_TEXT }),
  alarm('pedal-frio', 'Aceleração com motor frio', 'WARN', [when('Pedal', '>', 60), cold], { description: COLD_TEXT }),
]

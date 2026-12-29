import { SIGNAL_DEFS } from '@/signals/signalRegistry'
import type { DatalogRow } from '@/types/datalog'

/** Campos de cada quadro, na ordem, com os nomes das colunas do CSV da ECU. */
const FRAME_COLUMNS: Record<string, string[]> = {
  '#D01': ['Mess 1', 'RPM', 'MAP', 'Boost', 'Load %', 'Idle', 'Lambda 1', 'Inj. Pulse', 'Inj. Utiliz.',
    'VE Value', 'Ign. Adv.', 'Knock', 'A/C Input', 'Start Input', 'Outputs 1', 'Outputs 2', 'Lambda 2'],
  '#D02': ['Mess 2', 'Batt Volt.', 'CLT', 'IAT', 'Inj. DT', 'Ign. Dwell', 'KM/H', 'Lambda Loop',
    'Lambda Target', 'Lambda Corr', 'Strobo Angle', 'Turbo Target', 'ACC %', 'ACP %', 'dACC %', '0', '0'],
}

const NUMBER = /^-?\d+(\.\d+)?$/

/**
 * Sinais de um quadro `#D01` ou `#D02`, já convertidos; `null` para qualquer outra linha e para um
 * quadro com número de campos errado ou com um campo de sinal conhecido que não é número. Sem
 * checksum no protocolo, um campo estragado condena o quadro inteiro.
 */
export function decodeFrame(line: string): DatalogRow | null {
  const fields = line.split(';')
  const columns = FRAME_COLUMNS[fields[0]]
  if (!columns || fields.length !== columns.length) return null

  const values: DatalogRow = { timestamp_ms: 0 }
  for (const signal of SIGNAL_DEFS) {
    if (signal.column === undefined) continue
    // Nomes repetidos (as duas colunas "0"): a Marcha é a última, como no parser do CSV.
    const index = columns.lastIndexOf(signal.column)
    if (index < 0) continue
    const raw = fields[index].trim()
    if (!NUMBER.test(raw)) return null
    values[signal.name] = signal.convert!(raw)
  }
  return values
}

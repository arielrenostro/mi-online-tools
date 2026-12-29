/** Um ciclo da Master (quadros `#D01` e `#D02`) e quanto esperar antes de enviá-lo. */
export interface SimCycle { delayMs: number; data: string }

export const DEFAULT_CYCLE_MS = 100

/**
 * Converte um datalog CSV (tokens crus da ECU) nos quadros que a Master enviaria. O intervalo segue
 * a coluna `Timestamp`; sem ela (ou com valor inválido), 100 ms.
 */
export function logToCycles(csv: string): SimCycle[] {
  const cycles: SimCycle[] = []
  let previous: number | null = null
  for (const line of csv.split('\n')) {
    const fields = line.trim().split(';')
    const d01 = fields.indexOf('#D01')
    const d02 = fields.indexOf('#D02')
    if (d01 < 0 || d02 < d01) continue // cabeçalho, linha vazia ou incompleta
    const timestamp = d01 > 0 && /^\d+$/.test(fields[0]) ? Number(fields[0]) : null
    const delta = timestamp !== null && previous !== null ? timestamp - previous : 0
    previous = timestamp
    cycles.push({
      delayMs: delta > 0 ? delta : DEFAULT_CYCLE_MS,
      data: `${fields.slice(d01, d02).join(';')}\n${fields.slice(d02).join(';')}\n`,
    })
  }
  return cycles
}

import { runtimeContext } from '@/signals/displayRows'
import { applyRuntimeSignals } from '@/signals/runtimeSignals'
import { SIGNAL_DEFS } from '@/signals/signalRegistry'
import type { ConstantsValues } from '@/store/constantsStore'
import type { DatalogRow } from '@/types/datalog'

const DERIVED = SIGNAL_DEFS.filter(s => s.compute !== undefined)

/**
 * Os últimos valores recebidos mais os derivados e os de runtime, com as mesmas fórmulas do
 * datalog. Sinal cujas entradas ainda não chegaram fica de fora.
 */
export function withDerived(received: DatalogRow, constants: ConstantsValues): DatalogRow {
  const row: DatalogRow = { ...received }
  for (const signal of DERIVED) {
    if (signal.inputs && !signal.inputs.every(name => Number.isFinite(row[name]))) continue
    row[signal.name] = signal.compute!(row)
  }
  applyRuntimeSignals(row, runtimeContext(constants))
  for (const name of Object.keys(row)) if (!Number.isFinite(row[name])) delete row[name]
  return row
}

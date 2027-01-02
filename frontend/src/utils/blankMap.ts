/** Os valores de uma edição que não veio de referência (capability `map-reference`, "Editing without a reference"). */
import { CURVES, GEARS, NO_LIMIT, RPM_CURVES, RPM_POINTS, CURVE_POINTS, IDLE_POINTS, curveValueKey, curveXKey, groupFields, idleCltKey, isCurve, overboostKey, rpmCurveKey, PEDAL_AXIS, PEDAL_MODES, pedalKey } from './mapSettings'
import type { Axes, SettingsGroupId, SettingsValues, TableId } from '@/types/map'

/** Os eixos de um mapa MasterInjection padrão; o app não edita eixos. MAP do maior para o menor. */
export const STANDARD_AXES: Axes = {
  rpmBreakpoints: [400, 800, 1200, 1600, 2000, 2400, 2800, 3200, 3600, 4000, 4400, 4800, 5200, 5600, 6200, 6800],
  mapBreakpoints: [240, 220, 200, 180, 160, 140, 120, 100, 90, 80, 70, 60, 50, 40, 30, 20],
}

/** Valor guardado em cada célula: o mínimo da VE (10%), avanço zero e lambda 1,00. */
const BLANK_CELL: Record<TableId, number> = { ve: 100, ignition: 0, lambda: 1000 }

export const blankCells = (table: TableId, axes: Axes): number[][] =>
  axes.mapBreakpoints.map(() => axes.rpmBreakpoints.map(() => BLANK_CELL[table]))

/** -20 a 120 °C em Kelvin, e 9 a 16 V em décimos: os eixos padrão das curvas. */
const TEMPERATURES = [253, 273, 293, 313, 333, 353, 373, 393]
const VOLTS = [90, 100, 110, 120, 130, 140, 150, 160]
/** Compensações de combustível: 100% é não compensar. */
const NEUTRAL_100 = ['fuelClt', 'fuelIat', 'fuelStart']

const points = (n: number) => Array.from({ length: n }, (_, i) => i)

/**
 * Os campos de um grupo em zero, exceto onde zero não faz sentido. Um campo que não aceita zero
 * (ganho I, frequência, rampas) fica marcado no próprio campo até ser preenchido, e impede gravar.
 */
export function blankValues(group: SettingsGroupId): SettingsValues {
  const values: SettingsValues = Object.fromEntries(groupFields(group).map(f => [f.key, 0]))
  if (isCurve(group)) {
    const axis = CURVES[group].x === 'Bateria' ? VOLTS : TEMPERATURES
    for (const i of points(CURVE_POINTS)) {
      values[curveXKey(group, i)] = axis[i]
      if (NEUTRAL_100.includes(group)) values[curveValueKey(group, i)] = 100
    }
  } else if (group === 'pedal') {
    // Linear: uma curva zerada, se gravada, nunca abriria a borboleta.
    PEDAL_MODES.forEach((_, mode) => PEDAL_AXIS.forEach((pedal, i) => { values[pedalKey(mode, i)] = pedal }))
  } else if (group === 'rpm') {
    for (const i of points(IDLE_POINTS)) values[idleCltKey(i)] = TEMPERATURES[i]
  } else if (group === 'boostRpm' || group === 'boostOver') {
    if (group === 'boostOver') for (const gear of points(GEARS)) values[overboostKey(gear)] = 100
    const curve = RPM_CURVES.find(c => c.group === group)!
    for (const i of points(RPM_POINTS)) values[rpmCurveKey(curve.id, i)] = NO_LIMIT
  }
  return values
}

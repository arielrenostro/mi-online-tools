/** Uma curva de compensação: a barra do mapa e a curva. */
import { CURVES, CURVE_POINTS, curveValueKey, curveXKey, curveXUnit } from '@/utils/mapSettings'
import type { CurveId } from '@/types/map'
import { CurveView } from './CurveView'
import { CurveSection, SettingsTab } from './SettingsTab'
import { useSettings } from './useSettings'

const POINTS = Array.from({ length: CURVE_POINTS }, (_, i) => i)
const VALUE_LABELS: Record<string, string> = { '%': 'Percentual (%)', us: 'Tempo (us)', '°': 'Graus (°)' }

export function CurveTab({ curve }: { curve: CurveId }) {
  const settings = useSettings(curve)
  if (!settings.values) return null
  const def = CURVES[curve]
  const xUnit = curveXUnit(curve)

  return (
    <SettingsTab group={curve} settings={settings}>
      <CurveSection title={def.name}>
        <CurveView
          settings={settings} title={def.name}
          xLabel={`${def.x} (${xUnit})`} yLabel={VALUE_LABELS[def.unit]} yName={VALUE_LABELS[def.unit]}
          xKeys={POINTS.map(i => curveXKey(curve, i))} yKeys={POINTS.map(i => curveValueKey(curve, i))}
        />
      </CurveSection>
    </SettingsTab>
  )
}

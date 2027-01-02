/** Uma pressão por rotação; o eixo é o RPM do mapa, só de leitura. */
import { NO_LIMIT, RPM_CURVES, RPM_POINTS, pressureDomain, rpmCurveKey } from '@/utils/mapSettings'
import { CurveView } from '../settings/CurveView'
import { CurveSection } from '../settings/SettingsTab'
import type { Settings } from '../settings/useSettings'
import { useRpmColumns } from './useRpmColumns'

const POINTS = Array.from({ length: RPM_POINTS }, (_, i) => i)

export function BoostCurve({ settings, curve }: { settings: Settings; curve: (typeof RPM_CURVES)[number] }) {
  const { labels, known } = useRpmColumns()
  return (
    <CurveSection title={curve.name}>
      <CurveView
        settings={settings} title={curve.name}
        xLabel={known ? 'RPM' : 'Ponto'} yLabel="Boost (kPa)" yName="Boost (kPa)"
        xValues={labels} yKeys={POINTS.map(i => rpmCurveKey(curve.id, i))}
        yDomain={pressureDomain} offScaleFrom={NO_LIMIT}
      />
    </CurveSection>
  )
}

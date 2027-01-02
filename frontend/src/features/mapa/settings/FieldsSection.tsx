/** Seções de "Ajustes do motor" feitas só de campos soltos: Injeção, Partida, Sensores e Câmbio. */
import type { BoostGroupId, CurveId, SettingsGroupId } from '@/types/map'
import { GEARS, gearSpeedKey } from '@/utils/mapSettings'
import { SettingsField } from './SettingsField'
import { Block } from './SettingsTab'
import type { Settings } from './useSettings'

export type FieldsGroup = Exclude<SettingsGroupId, 'acceleration' | 'rpm' | 'pedal' | CurveId | BoostGroupId>

interface BlockDef {
  /** Ausente quando o título da seção já diz. */
  title?: string
  fields: string[]
}

const BLOCKS: Record<FieldsGroup, BlockDef[]> = {
  fuel: [
    { title: 'Injeção', fields: ['basePulse', 'injectionAngle', 'pumpTimer'] },
    { title: 'Cut off', fields: ['cutOffIn', 'cutOffOut'] },
  ],
  start: [{ fields: ['startPulse', 'startDwell'] }],
  sensors: [
    { title: 'Sensor de rotação', fields: ['ignitionOffset', 'signalEdge'] },
    { title: 'Sensor de fase', fields: ['cylinderValue'] },
  ],
  other: [
    { title: 'Velocidade', fields: ['speedDivisor'] },
    { title: 'Vel @ 3000 RPM', fields: Array.from({ length: GEARS }, (_, i) => gearSpeedKey(i + 1)) },
  ],
}

export function FieldsSection({ group, settings }: { group: FieldsGroup; settings: Settings }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {BLOCKS[group].map(block => (
        <Block key={block.title ?? group} title={block.title}>
          {block.fields.map(name => <SettingsField key={name} settings={settings} name={name} />)}
        </Block>
      ))}
    </div>
  )
}

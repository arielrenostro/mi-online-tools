/** Seções feitas só de campos soltos: Combustível, Partida, Sensores e Câmbio. */
import type { BoostGroupId, CurveId, SettingsGroupId } from '@/types/map'
import { GEARS, gearSpeedKey } from '@/utils/mapSettings'
import { SettingsField } from './SettingsField'
import { Block, SettingsTab } from './SettingsTab'
import { useSettings } from './useSettings'

export type FieldsGroup = Exclude<SettingsGroupId, 'acceleration' | 'rpm' | CurveId | BoostGroupId>

interface BlockDef {
  title:  string
  fields: string[]
}

const BLOCKS: Record<FieldsGroup, BlockDef[]> = {
  fuel: [
    { title: 'Injeção', fields: ['basePulse', 'injectionAngle', 'pumpTimer'] },
    { title: 'Cut off', fields: ['cutOffIn', 'cutOffOut'] },
  ],
  start: [{ title: 'Partida', fields: ['startPulse', 'startDwell'] }],
  sensors: [
    { title: 'Sensor de rotação', fields: ['ignitionOffset', 'signalEdge'] },
    { title: 'Sensor de fase', fields: ['cylinderValue'] },
  ],
  other: [
    { title: 'Velocidade', fields: ['speedDivisor'] },
    { title: 'Vel @ 3000 RPM', fields: Array.from({ length: GEARS }, (_, i) => gearSpeedKey(i + 1)) },
  ],
}

export function FieldsTab({ group }: { group: FieldsGroup }) {
  const settings = useSettings(group)
  if (!settings.values) return null

  return (
    <SettingsTab group={group} settings={settings}>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {BLOCKS[group].map(block => (
          <Block key={block.title} title={block.title}>
            {block.fields.map(name => <SettingsField key={name} settings={settings} name={name} />)}
          </Block>
        ))}
      </div>
    </SettingsTab>
  )
}

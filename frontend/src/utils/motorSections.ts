/** Seções de "Ajustes do motor": o endereço sob `/mapa/motor` e o grupo de ajustes de cada uma. */
import type { SettingsGroupId } from '@/types/map'

export const MOTOR_SECTIONS = {
  combustivel: 'fuel',
  partida:     'start',
  aceleracao:  'acceleration',
  rotacao:     'rpm',
  sensores:    'sensors',
  outros:      'other',
} as const satisfies Record<string, SettingsGroupId>

export type MotorSection = keyof typeof MOTOR_SECTIONS
export const MOTOR_SECTION_IDS = Object.keys(MOTOR_SECTIONS) as MotorSection[]
export const DEFAULT_MOTOR_SECTION: MotorSection = 'combustivel'

/** A seção de um caminho (`/mapa/motor/partida` → `partida`), ou `null`. */
export function sectionFromPath(pathname: string): MotorSection | null {
  const [, root, tab, section] = pathname.split('/')
  return root === 'mapa' && tab === 'motor' && (MOTOR_SECTION_IDS as string[]).includes(section) ? (section as MotorSection) : null
}

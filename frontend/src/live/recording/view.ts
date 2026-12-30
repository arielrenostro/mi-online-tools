import type { RecorderState } from './recorder'

export type RecordingAction = 'start' | 'pause' | 'resume' | 'stop'

const two = (n: number) => String(n).padStart(2, '0')

export function formatElapsed(ms: number): string {
  const total = Math.floor(ms / 1000)
  const hours = Math.floor(total / 3600)
  const rest = `${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`
  return hours > 0 ? `${hours}:${rest}` : rest
}

export const formatSize = (bytes: number) => `${(bytes / 1048576).toFixed(1).replace('.', ',')} MB`

/** O que os controles de gravação mostram em cada estado. */
export function recordingView({ state, ready, auto, error }: {
  state: RecorderState
  /** A Master está transmitindo. */
  ready: boolean
  auto: boolean
  error: 'save' | 'stuck' | null
}): { actions: RecordingAction[]; message: string | null } {
  const stuck = error === 'stuck' ? 'A gravação não está sendo salva: feche outras abas ou janelas do app.' : null
  if (state === 'recording') return { actions: ['pause', 'stop'], message: stuck }
  if (state === 'paused') return { actions: ['resume', 'stop'], message: stuck }
  const waiting = auto ? 'A gravação começa sozinha quando a ECU conectar.' : 'Conecte na ECU para gravar.'
  return {
    actions: ready ? ['start'] : [],
    message: error === 'save'
      ? 'Não foi possível salvar a gravação: verifique o espaço do aparelho.'
      : ready ? null : waiting,
  }
}

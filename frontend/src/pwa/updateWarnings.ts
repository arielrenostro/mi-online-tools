import type { RecorderState } from '@/live/recording/recorder'

/** O que o recarregamento de uma atualização interrompe. */
export function updateWarnings(connected: boolean, recording: RecorderState): string[] {
  const warnings: string[] = []
  if (connected) warnings.push('A conexão com a ECU vai cair.')
  if (recording !== 'idle') {
    const which = recording === 'paused' ? 'pausada' : 'em andamento'
    warnings.push(`A gravação ${which} será encerrada. O que já foi gravado fica salvo.`)
  }
  return warnings
}

import type { Severity } from './model'

export const PATTERNS: Record<Severity, { beeps: number; frequency: number }> = {
  WARN:     { beeps: 2, frequency: 880 },
  CRITICAL: { beeps: 4, frequency: 1200 },
}
const BEEP_S = 0.12
const GAP_S = 0.08
const PAUSE_S = 1
const VOLUME = 0.8

/** No toque, `pointerdown` não conta como gesto do usuário: o navegador só libera no fim do toque. */
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']

/** Libera o áudio em qualquer gesto, antes de a tela tratá-lo. Devolve a limpeza. */
export function bindUnlock(target: EventTarget, unlock: () => void): () => void {
  GESTURES.forEach(type => target.addEventListener(type, unlock, { capture: true }))
  return () => GESTURES.forEach(type => target.removeEventListener(type, unlock, { capture: true }))
}

export interface AlarmSound {
  /** `null` cala. A mesma chave não reinicia o ciclo; outra corta e começa já. */
  play(next: { key: string; severity: Severity } | null): void
  /** Cria ou retoma o áudio: o navegador só libera dentro de um toque. */
  unlock(): void
  blocked(): boolean
}

export function createAlarmSound(makeContext: () => AudioContext = () => new AudioContext()): AlarmSound {
  let context: AudioContext | null = null
  let current: { key: string; severity: Severity } | null = null
  let timer: ReturnType<typeof setInterval> | undefined
  let beeping: OscillatorNode[] = []

  /**
   * iOS: só `playback` toca com a chave de silencioso, e ele interrompe a música. Por isso vale apenas
   * enquanto há alarme; no resto do tempo o app não mexe no som dos outros.
   */
  function claim(sounding: boolean) {
    const session = (globalThis.navigator as { audioSession?: { type: string } } | undefined)?.audioSession
    if (session) session.type = sounding ? 'playback' : 'transient'
  }

  function ensure(): AudioContext | null {
    if (context) return context
    try {
      context = makeContext()
      claim(current !== null)
    } catch {
      context = null
    }
    return context
  }

  function silence() {
    beeping.forEach(oscillator => { oscillator.stop(); oscillator.disconnect() })
    beeping = []
  }

  function cycle(severity: Severity) {
    // Com o áudio suspenso o relógio dele não anda: agendar empilharia bipes para depois.
    if (!context || context.state !== 'running') return
    const { beeps, frequency } = PATTERNS[severity]
    const gain = context.createGain()
    gain.gain.value = VOLUME
    gain.connect(context.destination)
    beeping = []
    for (let i = 0; i < beeps; i++) {
      const oscillator = context.createOscillator()
      oscillator.type = 'square'
      oscillator.frequency.value = frequency
      oscillator.connect(gain)
      const at = context.currentTime + i * (BEEP_S + GAP_S)
      oscillator.start(at)
      oscillator.stop(at + BEEP_S)
      beeping.push(oscillator)
    }
  }

  return {
    play(next) {
      if (next?.key === current?.key && next?.severity === current?.severity) return
      clearInterval(timer)
      silence()
      current = next
      claim(next !== null)
      if (!next) return
      ensure()
      cycle(next.severity)
      const period = PATTERNS[next.severity].beeps * (BEEP_S + GAP_S) + PAUSE_S
      timer = setInterval(() => cycle(next.severity), period * 1000)
    },
    unlock() {
      const audio = ensure()
      if (audio && audio.state !== 'running') void audio.resume().catch(() => {})
    },
    blocked: () => current !== null && context?.state !== 'running',
  }
}

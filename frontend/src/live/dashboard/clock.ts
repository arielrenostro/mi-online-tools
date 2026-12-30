/** Acima disso a diferença entre os relógios é sono do aparelho, não um acerto da hora do sistema. */
const SLEEP_MS = 5000

/**
 * Relógio dos gráficos, em ms. `performance.now()` pode parar com o celular dormindo, e amostras de
 * minutos atrás pareceriam recentes; o que o relógio do sistema andou a mais é somado. Nunca volta.
 */
export function createClock(perf = () => performance.now(), wall = () => Date.now()) {
  let offset = 0
  let lastPerf = perf()
  let lastWall = wall()
  return function now(): number {
    const p = perf()
    const w = wall()
    const slept = (w - lastWall) - (p - lastPerf)
    if (slept > SLEEP_MS) offset += slept
    lastPerf = p
    lastWall = w
    return p + offset
  }
}

export const now = createClock()

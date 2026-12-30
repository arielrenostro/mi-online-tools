export const AUTO_HIDE_MS = 4000

/** Esconde a interface depois de um tempo sem toque. */
export function createAutoHide(onChange: (hidden: boolean) => void, ms = AUTO_HIDE_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined
  return {
    reveal() {
      clearTimeout(timer)
      onChange(false)
      timer = setTimeout(() => onChange(true), ms)
    },
    stop() {
      clearTimeout(timer)
      onChange(false)
    },
  }
}

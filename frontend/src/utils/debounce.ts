// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<T extends (...args: any[]) => any>(fn: T, ms: number) {
  let timer: ReturnType<typeof setTimeout>
  const run = (...args: Parameters<T>): void => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
  /** Descarta a chamada pendente. */
  run.cancel = () => clearTimeout(timer)
  return run
}

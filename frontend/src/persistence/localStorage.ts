/** `false` quando o navegador recusa a escrita (cota cheia, modo restrito). */
export function lsSet<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    console.warn('[miot] localStorage write failed:', key)
    return false
  }
}

export function lsGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function lsClear(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch { /* ignore */ }
}

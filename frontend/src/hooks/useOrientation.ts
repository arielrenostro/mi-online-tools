import { useSyncExternalStore } from 'react'
import type { Orientation } from '@/live/dashboard/model'

const QUERY = '(orientation: portrait)'

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useOrientation(): Orientation {
  return useSyncExternalStore(subscribe, () => (window.matchMedia(QUERY).matches ? 'PORTRAIT' : 'LANDSCAPE'))
}

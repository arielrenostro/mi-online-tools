import { useEffect, useRef, useState } from 'react'

/** Se o elemento está à vista, inclusive dentro de áreas que rolam. */
export function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null)
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  return [ref, onScreen] as const
}

import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

interface Props {
  to: string
  label: string
  /** A aba, quando `to` aponta para um item dentro dela. */
  tab?: string
}

const BASE = 'flex-shrink-0 whitespace-nowrap px-4 py-2 text-sm'

export function MapaTabLink({ to, label, tab = to }: Props) {
  const ref = useRef<HTMLAnchorElement>(null)
  const { pathname } = useLocation()
  const active = `${pathname}/`.includes(`/mapa/${tab}/`)
  // Na barra que rola, a aba aberta fica à vista.
  useEffect(() => {
    if (active) ref.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [active])

  return (
    <NavLink
      ref={ref}
      to={to}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? `${BASE} border-b-2 border-accent text-accent font-medium`
          : `${BASE} text-gray-500 hover:text-gray-300`
      }
    >
      {label}
    </NavLink>
  )
}

import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

interface Props {
  to: string
  label: string
}

const BASE = 'flex-shrink-0 whitespace-nowrap px-4 py-2 text-sm'

export function MapaTabLink({ to, label }: Props) {
  const ref = useRef<HTMLAnchorElement>(null)
  const { pathname } = useLocation()
  // Na barra que rola, a aba aberta fica à vista.
  useEffect(() => {
    if (pathname.includes(`/mapa/${to}`)) ref.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [pathname, to])

  return (
    <NavLink
      ref={ref}
      to={to}
      className={({ isActive }) =>
        isActive
          ? `${BASE} border-b-2 border-accent text-accent font-medium`
          : `${BASE} text-gray-500 hover:text-gray-300`
      }
    >
      {label}
    </NavLink>
  )
}

/**
 * Menu de itens com miniaturas (capability `design-system`, "Subject with several items"): coluna à
 * esquerda em tela larga, faixa rolável acima do conteúdo em tela estreita.
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

export interface MenuItem {
  to:        string
  label:     string
  thumbnail: ReactNode
}

export function ItemMenu({ items, label }: { items: MenuItem[]; label: string }) {
  const nav = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  // Na faixa que rola, o item aberto fica à vista.
  useEffect(() => {
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [pathname])

  return (
    <nav ref={nav} aria-label={label} className="flex gap-2 overflow-x-auto border-b border-gray-800 px-3 py-2 lg:sticky lg:top-0 lg:w-36 lg:shrink-0 lg:flex-col lg:self-start lg:border-b-0 lg:px-2">
      {items.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end
          className={({ isActive }) => `flex w-28 shrink-0 flex-col gap-1 rounded-control border p-1.5 text-xs lg:w-full ${
            isActive ? 'border-accent text-accent font-medium' : 'border-gray-800 text-gray-400 hover:text-gray-200'}`}
        >
          <span className="block h-10 overflow-hidden rounded bg-gray-900">{item.thumbnail}</span>
          <span className="truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

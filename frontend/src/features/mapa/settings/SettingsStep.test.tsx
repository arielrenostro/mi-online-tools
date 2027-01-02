import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SettingsField } from './SettingsField'
import type { Settings } from './useSettings'

const settings = (patch: Partial<Settings>): Settings => ({
  values: { pumpTimer: 0, idleRpm0: 1200 }, reference: null, source: null,
  available: { file: false, ecu: false }, origin: undefined, editing: true, issues: {}, set: () => {}, setMany: () => {}, ...patch,
})

/** O botão "−" que o campo desenha, achado percorrendo o que o componente devolve. */
function minus(s: Settings, name: string) {
  let click: (() => void) | undefined
  function walk(node: unknown) {
    if (Array.isArray(node)) return node.forEach(walk)
    const el = node as ReactElement<{ children?: unknown; onClick?: () => void; 'aria-label'?: string }>
    if (!el?.props) return
    if (el.props['aria-label']?.startsWith('Diminuir')) click = el.props.onClick
    walk(el.props.children)
  }
  // Os hooks só existem dentro de um render.
  renderToStaticMarkup(createElement(() => { const tree = SettingsField({ settings: s, name }); walk(tree); return tree }))
  return click!
}

describe('botões de passo', () => {
  it('"−" não passa de zero', () => {
    const sent: number[] = []
    minus(settings({ set: (_, raw) => sent.push(raw) }), 'pumpTimer')()
    expect(sent).toEqual([0])
  })

  it('célula de tabela não tem botões', () => {
    const html = renderToStaticMarkup(createElement(SettingsField, { settings: settings({}), name: 'idleRpm0', compact: true }))
    expect(html).not.toContain('Aumentar')
  })
})

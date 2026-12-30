import { useState, useRef, useEffect } from 'react'
import { IconInterpolateH, IconInterpolateV } from '@/components/MapEditIcons'

interface Props {
  cellCount:         number
  /** Valor de uma célula selecionada, como a tabela o mostra, para o exemplo de "Definir". */
  example:           string
  onApply:           (type: 'pct' | 'add' | 'fixed', value: number) => void
  onClose:           () => void
  canInterpolateH?:  boolean
  canInterpolateV?:  boolean
  onInterpolate?:    (direction: 'h' | 'v') => void
}

export default function BulkEditModal({
  cellCount, example, onApply, onClose, canInterpolateH, canInterpolateV, onInterpolate,
}: Props) {
  const [pct,   setPct]   = useState('')
  const [add,   setAdd]   = useState('')
  const [fixed, setFixed] = useState('')
  const pctRef = useRef<HTMLInputElement>(null)

  useEffect(() => { pctRef.current?.focus() }, [])

  function apply() {
    const addNum   = parseFloat(add)
    const fixedNum = parseFloat(fixed)
    const pctNum   = parseFloat(pct)
    if (!isNaN(addNum))   { onApply('add',   addNum);   return }
    if (!isNaN(fixedNum)) { onApply('fixed', fixedNum); return }
    if (!isNaN(pctNum))   { onApply('pct',   pctNum);   return }
    onClose()
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); onClose() }
    if (e.key === 'Enter')  { e.stopPropagation(); e.preventDefault(); apply() }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center"
      onKeyDown={handleKey}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-80 p-6">
        <h3 className="text-sm font-semibold text-gray-100 mb-0.5">Editar células selecionadas</h3>
        <p className="text-xs text-gray-500 mb-4">
          {cellCount} célula{cellCount !== 1 ? 's' : ''} selecionada{cellCount !== 1 ? 's' : ''}
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-400 block mb-1">Percentual (%)</label>
            <input
              ref={pctRef}
              type="number"
              placeholder="+5 ou -10"
              value={pct}
              onChange={e => { setPct(e.target.value); setAdd(''); setFixed('') }}
              className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-1.5 text-sm text-gray-100 focus:outline-none focus:border-accent"
            />
            <p className="text-xs text-gray-600 mt-0.5">Ajusta cada célula pelo percentual indicado</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-gray-700" />
            <span className="text-xs text-gray-600">ou</span>
            <div className="flex-1 h-px bg-gray-700" />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Acrescentar um valor</label>
            <input
              type="number"
              placeholder="+5 ou -3"
              value={add}
              onChange={e => { setAdd(e.target.value); setPct(''); setFixed('') }}
              className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-1.5 text-sm text-gray-100 focus:outline-none focus:border-accent"
            />
            <p className="text-xs text-gray-600 mt-0.5">Soma ou subtrai o valor de cada célula</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-gray-700" />
            <span className="text-xs text-gray-600">ou</span>
            <div className="flex-1 h-px bg-gray-700" />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Definir um valor</label>
            <input
              type="number"
              placeholder={`ex: ${example}`}
              value={fixed}
              onChange={e => { setFixed(e.target.value); setPct(''); setAdd('') }}
              className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-1.5 text-sm text-gray-100 focus:outline-none focus:border-accent"
            />
            <p className="text-xs text-gray-600 mt-0.5">Define todas as células para este valor</p>
          </div>

          {onInterpolate && (
            <>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-gray-700" />
                <span className="text-xs text-gray-600">ou</span>
                <div className="flex-1 h-px bg-gray-700" />
              </div>

              <div className="flex justify-center gap-2">
                <button
                  onClick={() => onInterpolate('h')}
                  disabled={!canInterpolateH}
                  title="Interpolar horizontal (H)"
                  className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-800 disabled:hover:text-gray-400"
                >
                  <IconInterpolateH />
                </button>
                <button
                  onClick={() => onInterpolate('v')}
                  disabled={!canInterpolateV}
                  title="Interpolar vertical (V)"
                  className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-800 disabled:hover:text-gray-400"
                >
                  <IconInterpolateV />
                </button>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded bg-gray-700 hover:bg-gray-600 text-sm text-gray-300 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={apply}
            className="px-3 py-1.5 rounded bg-accent hover:bg-accent-hover text-sm text-surface font-medium transition-colors"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  )
}

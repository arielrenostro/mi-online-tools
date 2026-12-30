import { getDB, type MapDBEntry } from './db'
import type { MapModel } from '@/types/map'

export interface EditableTables {
  cells:    number[][] | null
  ignition: number[][] | null
  lambda:   number[][] | null
}

export async function saveMap(originalModel: MapModel, editable: EditableTables): Promise<void> {
  const db = await getDB()
  const entry: MapDBEntry = {
    originalModel,
    editableCells:         editable.cells,
    editableIgnitionCells: editable.ignition,
    editableLambdaCells:   editable.lambda,
    csvBlob: new Blob([originalModel.rawLines.join('\n')]),
    savedAt: Date.now(),
  }
  await db.put('map', entry, 'current')
}

/** Lê e grava na mesma transação: uma importação nunca fica no meio e é sobrescrita. */
async function patchEntry(patch: Partial<MapDBEntry>): Promise<void> {
  const db    = await getDB()
  const tx    = db.transaction('map', 'readwrite')
  const entry = (await tx.store.get('current')) as MapDBEntry | undefined
  if (entry) await tx.store.put({ ...entry, ...patch }, 'current')
  await tx.done
}

export const updateEditableCells = (cells: number[][]) => patchEntry({ editableCells: cells })
export const updateIgnitionCells = (cells: number[][]) => patchEntry({ editableIgnitionCells: cells })
export const updateLambdaCells   = (cells: number[][]) => patchEntry({ editableLambdaCells: cells })

export async function loadMap(): Promise<MapDBEntry | undefined> {
  const db = await getDB()
  return db.get('map', 'current')
}

export async function clearMap(): Promise<void> {
  const db = await getDB()
  await db.delete('map', 'current')
}

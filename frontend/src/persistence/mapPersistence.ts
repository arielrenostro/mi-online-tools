import { getDB, type LegacyMapDBEntry, type MapDBEntry } from './db'
import { SETTINGS_VERSION, type EditSettings } from '@/utils/mapSettings'

export async function saveMap(entry: Omit<MapDBEntry, 'savedAt'>): Promise<void> {
  const db = await getDB()
  await db.put('map', { ...entry, settingsVersion: SETTINGS_VERSION, savedAt: Date.now() }, 'current')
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

export const updateEditSettings  = (edit: EditSettings) => patchEntry({ editSettings: edit })

export async function loadMap(): Promise<MapDBEntry | LegacyMapDBEntry | undefined> {
  const db = await getDB()
  return db.get('map', 'current')
}

export async function clearMap(): Promise<void> {
  const db = await getDB()
  await db.delete('map', 'current')
}

import type { SettingsReference } from '@/types/map'
import type { EditSettings } from '@/utils/mapSettings'
import { openDB, type IDBPDatabase } from 'idb'
import type { Axes, MapModel } from '@/types/map'
import type { DatalogModel } from '@/types/datalog'

export interface MapDBEntry {
  fileMap:               MapModel | null
  ecuMap:                MapModel | null
  axes:                  Axes | null
  editableCells:         number[][] | null
  editableIgnitionCells: number[][] | null
  editableLambdaCells:   number[][] | null
  /** Ausentes em mapas salvos antes dos ajustes. */
  fileSettings?:         SettingsReference | null
  ecuSettings?:          SettingsReference | null
  editSettings?:         EditSettings
  /** Ausente em mapas salvos antes dos grupos de "Ajustes do motor". */
  settingsVersion?:      number
  savedAt:               number
}

/** Formato anterior às referências; lido e convertido em `mapMigration.ts`. */
export interface LegacyMapDBEntry {
  originalModel:         MapModel
  editableCells:         number[][] | null
  editableIgnitionCells: number[][] | null
  editableLambdaCells:   number[][] | null
  savedAt:               number
}

export interface LogDBEntry {
  hash:     string
  filename: string
  model:    DatalogModel
  csvBlob:  Blob
  savedAt:  number
}

export const DB_NAME    = 'miot-db'
export const DB_VERSION = 5

/** O mínimo do `IDBPDatabase` que o upgrade usa — permite testar sem um IndexedDB. */
export interface UpgradableDB {
  createObjectStore(name: string, options?: { keyPath?: string | string[] }): { createIndex(name: string, keyPath: string): unknown }
}

export function upgradeDb(db: UpgradableDB, oldVersion: number): void {
  if (oldVersion < 1) {
    db.createObjectStore('map')
    const logs = db.createObjectStore('logs', { keyPath: 'hash' })
    logs.createIndex('by-filename', 'filename')
    // 'tuning-output' store from v1 is orphaned as of v3 (auto-tuning
    // removed) — left in place rather than migrated away; harmless.
    db.createObjectStore('tuning-output')
  }
  if (oldVersion < 2) {
    // 'tuning-history' store from v2 is orphaned as of v3 (auto-tuning
    // removed) — left in place rather than migrated away; harmless.
    const history = db.createObjectStore('tuning-history', { keyPath: 'id' })
    history.createIndex('by-mapName', 'mapName')
  }
  if (oldVersion < 3) {
    // Holds the single "last" snapshot. As of v4 it is only read once, to migrate it into a
    // correction run, and then emptied; the store itself stays (like the orphans above).
    db.createObjectStore('correction-snapshot')
  }
  if (oldVersion < 4) {
    db.createObjectStore('correction-runs', { keyPath: 'id' })
  }
  if (oldVersion < 5) {
    db.createObjectStore('recordings', { keyPath: 'id' })
    db.createObjectStore('recording-chunks', { keyPath: ['recordingId', 'seq'] })
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _db: IDBPDatabase<any> | null = null

export async function getDB() {
  if (_db) return _db
  _db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) { upgradeDb(db, oldVersion) },
    // Uma versão mais nova do app (outra aba) precisa do banco: cede em vez de travá-la.
    blocking() { _db?.close(); _db = null },
    // O navegador encerrou a conexão (ex.: memória, em segundo plano): a próxima chamada reabre.
    terminated() { _db = null },
  })
  return _db
}

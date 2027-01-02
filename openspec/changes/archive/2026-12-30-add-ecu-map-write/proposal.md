# Proposal

## Why

The map read from the ECU and the map being edited are the same object, so reading overwrites the
work and there is no way to look at what is in the ECU without touching the edit. The user also needs
to write the edited map to the ECU. This replaces deliveries E4 and E5 of
`specs/ecu-map-roadmap.md`, on purpose unlike the Android app.

## What Changes

- **BREAKING** "Mapa original" becomes "Referência": a read-only view of either the ECU or the file
  map, chosen by the user, each available when it exists.
- **BREAKING** "Ler da ECU" updates only the ECU reference; it never changes the map being edited.
- **BREAKING** Importing a file updates only the file reference; it fills the edit only for tables the
  edit does not have yet.
- **BREAKING** "Resetar" becomes "Copiar para edição": copies the selected reference into the edit,
  with confirmation.
- "Gravar na ECU" writes the edited map to the ECU RAM, without reading or comparing first.
- "Salvar na memória", a separate button, sends `#D04`.
- The ECU screen also offers "Copiar tudo para edição", which reads the whole map from the ECU and
  copies it into the edit.
- The Mapa tab "Arquivo" is renamed "Geral"; its route stays.
- No unsent marks, no undo of ECU writes, no flash baseline and no conflict screen.

## Capabilities

### New Capabilities

- `map-reference`: the two reference maps, choosing between them and copying into the edit.
- `ecu-map-write`: writing the edited map to the ECU RAM and saving it to the ECU memory.

### Modified Capabilities

- `ecu-map-read`: a reading updates only the ECU reference.
- `mapa-arquivo`: import and information per source, "Gravar tudo", "Copiar tudo".
- `mapa-ve`, `mapa-ignition`, `mapa-lambda`: reference section instead of the original map.
- `map-import-export`: export writes the edited map.
- `navigation-guards`: a tab opens when the reference or the edit has the table.
- `heatmap-editing`: modified cells and hover compare with the reference.
- `session-persistence`: both references and the edit persist.

## Impact

`store/{mapStore,ecuReadStore}`, `persistence/{mapPersistence,sessionRestorer}`, `types/map.ts`,
`utils/{mapImport,mapInfo,mapExporter}`, `live/master/` (write and save), `live/simulator/`,
`features/mapa/`, `components/guards/RequireMap.tsx`, `store/correctionStore.ts`, `pages/HomePage.tsx`.
No new dependency and no IndexedDB version change.

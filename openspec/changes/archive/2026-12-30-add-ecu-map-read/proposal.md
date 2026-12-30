# Proposal

## Why

The map only comes from a CSV file. The Android app reads it from the ECU, and the web app should
too: per screen or everything at once. This is delivery E3 of `specs/ecu-map-roadmap.md`, and the
command queue it introduces is what sending (E4) and saving to flash (E5) will use.

## What Changes

- A single queue for ECU commands: streaming stops, the whole batch runs, streaming resumes.
- "Ler da ECU" on the VE, Ignition and Lambda tabs reads the axes and that table; "Ler tudo" on the
  Arquivo tab reads the axes and the three tables.
- A table is applied only if every one of its lines arrived; the axes are required.
- When the ECU axes differ from the loaded map's, or a read table has edits, the same selection
  dialog of the file import opens. Otherwise the reading is applied directly.
- Each table records "ECU" and the time as its origin.
- A map read only from the ECU exports with just axes and tables, with a warning.
- Phase reading and inversion move to the same queue.
- The simulator answers axis and table lines.

Nothing is written to the ECU by this change, apart from the existing phase inversion.

## Capabilities

### New Capabilities

- `ecu-map-read`: reading the map from the ECU and applying it.

### Modified Capabilities

- `live-telemetry`: streaming pauses during command exchanges.
- `live-phase`: phase commands use the same queue.
- `mapa-arquivo`: "Ler tudo" and exporting a map without a base file.
- `navigation-guards`: a missing table also offers reading it from the ECU.

## Impact

`frontend/src/live/` (session, phase, new exchange queue, simulator), `store/{liveStore,mapStore}`,
`utils/{mapImport,mapExporter,mapInfo}`, `types/map.ts`, `features/mapa/`,
`components/guards/RequireMap.tsx`. No new dependency and no IndexedDB version change.

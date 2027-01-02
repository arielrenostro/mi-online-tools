# Proposal

## Why

The boost control of the map (the "Controle Boost" screen of the official software) cannot be seen or
changed in the app. Its fields were mapped to file lines with the official software and the ECU
simulator (see design.md).

## What Changes

- New "Boost" tab in Mapa, with the items "Por marcha", "Por rotação", "Overboost" and "Controle".
- "Por marcha": target pressure per gear (6 × 16) with its chart.
- "Por rotação": the normal pressure limit per RPM. 9999 does not limit the gear target.
- "Overboost": the percentage of each gear and the overboost pressure limit per RPM.
- "Controle": maximum pressure, TPS for boost control (%), valve frequency, P gain, I gain and maximum
  I action.
- The new lines take part in import, copy, read, write, export and the simulator.

Out of scope: the gear speeds (already in "Ajustes do motor" → "Câmbio"), any explanation or
calculation of how overboost acts, and marking which limit wins over a target.

## Capabilities

### New Capabilities

- `mapa-boost`: the Boost tab, its items, fields and editing.

### Modified Capabilities

- `map-settings`: the boost fields, their lines and validation.
- `mapa-arquivo`: a "Controle de boost" row in the Geral tab.
- `ecu-map-read`: reading the boost items.
- `ecu-map-write`: writing the boost items.

## Impact

`frontend/src`: `utils/mapSettings.ts`, `utils/subjects.ts`, `App.tsx`, `pages/MapaPage.tsx`, new
screens under `features/mapa/boost/`, `persistence/mapMigration.ts`,
`live/simulator/demoMap.csv`. Also the `master-injection` skill and `CLAUDE.md` index. No new
dependency.

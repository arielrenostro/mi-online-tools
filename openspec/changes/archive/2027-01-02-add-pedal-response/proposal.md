# Proposal

## Why

The pedal response of the electronic throttle (`#T03`) can only be changed in the official Windows
software. The user wants to change it in the web app.

## What Changes

- New Mapa tab "Acelerador" (`/mapa/acelerador`) with the two pedal response curves, "Modo 1" and
  "Modo 2": throttle opening over a fixed pedal axis of 8 points.
- The curves have ECU and file references, undo, read, write, import and export like the other
  settings.
- The tab is the future home of the throttle body settings, which are out of this change.

## Capabilities

### New Capabilities
- `mapa-acelerador`: the "Acelerador" tab and its pedal response curves.

### Modified Capabilities
- `map-settings`: fields, places and validation of the pedal response.
- `mapa-arquivo`: a pedal response row in the Geral tab.
- `ecu-map-read`: reading `#T03`, alone and with everything.

## Impact

- `frontend/src`: `utils/mapSettings.ts`, `utils/blankMap.ts`, `types/`, routing and Mapa tabs,
  `persistence/mapMigration.ts`, simulator sample map, a new screen under `features/mapa/`.
- `CLAUDE.md` spec index and `.claude/skills/master-injection/mapa-csv.md`.

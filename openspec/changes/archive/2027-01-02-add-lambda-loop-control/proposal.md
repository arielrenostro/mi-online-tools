# Proposal

## Why

Opening and closing the lambda loop during tuning today needs the official software or `mi-dashboard`.
The ECU screen is where the app customizes the ECU without editing the map, so the control belongs there.

## What Changes

- The ECU screen gets an "Ajustes na ECU" card holding the existing "Fase" section and a new
  "Malha lambda" section.
- "Malha lambda" has two buttons, "Abrir malha" (`#D06`) and "Fechar malha" (`#D05`).
- Opening asks for confirmation, because running in open loop can be dangerous; closing does not.
- The result is a toast based only on the ECU echo. The app keeps and shows no loop state.
- Nothing is saved to the ECU memory: restarting the ECU restores the normal loop.
- The app simulator echoes the two commands.
- The "Copiar tudo para edição" button leaves the ECU screen.

## Capabilities

### New Capabilities

- `live-lambda-loop`: opening and closing the lambda loop from the ECU screen.

### Modified Capabilities

- `live-connection`: the ECU screen content lists the "Ajustes na ECU" card where it listed "Fase".
- `map-reference`: the reading-and-copying of the whole map from the ECU screen is removed.

## Impact

- `frontend/src/pages/EcuPage.tsx`, `frontend/src/features/live/`, `frontend/src/store/liveStore.ts`
- `frontend/src/live/simulator/simulatorTransport.ts`
- `frontend/src/features/live/CopyFromEcuCard.tsx` (deleted), `frontend/src/store/ecuReadStore.ts`
- `CLAUDE.md` spec index

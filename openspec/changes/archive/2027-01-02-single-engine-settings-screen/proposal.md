# Proposal

## Why

"Ajustes do motor" splits a few small settings into six sections behind a side menu, so checking or
changing them means opening one section at a time. They fit together on one screen.

## What Changes

- "Ajustes do motor" becomes one screen with every setting of the six former sections, in the same
  order. The side menu and the narrow-screen selector are removed.
- The six sections stay as titles on that screen.
- One map toolbar for the whole screen: reference choice, copy, read, write, undo and redo act on all
  the settings of the screen.
- **BREAKING** (behavior): writing on this screen writes every edited setting of it, no longer only
  one section. An invalid field anywhere blocks the write.
- The addresses `/mapa/motor/<section>`, `/mapa/aceleracao` and `/mapa/rotacao` redirect to
  `/mapa/motor`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mapa-motor`: one screen with titled sections instead of navigation; single toolbar and undo.
- `mapa-aceleracao`: its blocks are part of the single screen; no own address or toolbar.
- `mapa-rotacao`: its blocks are part of the single screen; no own address.
- `navigation-guards`: the former addresses.
- `ecu-map-read`: "Ler da ECU" on the screen reads all its lines at once.
- `design-system`: small loose parameters share one screen instead of an item menu.

## Impact

`frontend/src`: `features/mapa/settings/` (`MotorPage`, `SettingsTab`, `FieldsTab`,
`AccelerationTab`, `RpmTab`), `App.tsx`, `utils/motorSections.ts`, `utils/undoTarget.ts`,
`store/mapStore.ts` (undo history), `store/uiStore.ts` and `types/ui.ts` (last section preference).
Also `CLAUDE.md`. No new dependency, no change to the file format or to the lines written.

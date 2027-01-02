# Proposal

## Why

A map could only be edited after importing a file or copying a reference. The user wants to edit any
screen from scratch, without a reference, and without an extra button.

## What Changes

- Every Mapa screen opens editable, with or without a map loaded. The "not loaded" notices are gone.
- The edit is created by the first change. It starts from the reference on screen, or from blank
  values without one: VE at its minimum, ignition 0, lambda 1.00, fuel compensations 100 %, pressure
  per RPM 9999, overboost 100 %, everything else 0, with the standard axes and breakpoints.
- A value that does not accept zero (ramps, I gain, valve frequency) is marked until filled and
  blocks writing and exporting, as any invalid value.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `map-reference`: editing without a reference; copying is no longer needed to edit.
- `navigation-guards`: no prerequisite for the Mapa screens.
- `mapa-aceleracao`, `mapa-compensacoes`, `mapa-motor`, `design-system`: no read-only or empty state.

## Impact

`frontend/src/store/mapStore.ts`, new `utils/editBase.ts` and `utils/blankMap.ts`, the Mapa screens
and `App.tsx`. `components/guards/RequireMap.tsx` is removed. No new dependency.

# Proposal

## Why

The speed of the car at 3000 RPM in each gear is how the ECU tells the gears apart, and today it can
only be set in the official software ("Controle boost" screen). The user wants it in the app.

## What Changes

- The "Outros" section of "Ajustes do motor" is renamed to "Câmbio", at the same address.
- "Ajustes do motor" → "Câmbio" gets a block "Vel @ 3000 RPM" with one speed (km/h) per gear, 1ª to 6ª.
- The six values are line `#G02`, positions 1 to 6. They take part in import, copy, read, write,
  export and the simulator, as the rest of Câmbio.
- Câmbio now needs two lines (`#X02` and `#G02`): a file without `#G02` does not offer Câmbio.
- Saved maps get the speeds from the file they keep.

The other values of the "Controle boost" screen stay out of scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `map-settings`: the six gear speeds and their line.
- `mapa-motor`: the section name and the block in it.
- `mapa-arquivo`: the section name in Geral.
- `ecu-map-read`: Câmbio reads `#G02` too.
- `session-persistence`: speeds of maps saved before this change.

## Impact

`frontend/src/utils/mapSettings.ts`, `features/mapa/settings/FieldsTab.tsx`,
`persistence/mapMigration.ts`, `live/simulator/demoMap.csv` and the `master-injection` skill. No new
dependency.

Apply after `add-map-compensations`, which is in progress and changes the same files and one of the
same requirements.

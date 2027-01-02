# Spec Delta

## REMOVED Requirements

### Requirement: Map prerequisite guard
**Reason**: every Mapa screen is editable without a map (`map-reference`).
**Migration**: none; `/mapa/*` addresses stay.

### Requirement: A missing table can be read from the ECU
**Reason**: there is no "not loaded" notice.
**Migration**: "Ler da ECU" is in the map toolbar.

### Requirement: Settings tabs prerequisite
**Reason**: every section is editable without a map.
**Migration**: none.

## MODIFIED Requirements

### Requirement: Curve routes
The curves SHALL be at `/mapa/ve/clt`, `/mapa/ve/iat`, `/mapa/ve/partida`, `/mapa/ve/tempo-morto`,
`/mapa/ignition/clt`, `/mapa/ignition/iat` and `/mapa/ignition/dwell`. Each SHALL open with or without
anything loaded.

#### Scenario: Curve without the table
- **WHEN** only `#F30` is loaded and the user opens `/mapa/ve/clt`
- **THEN** the curve is shown

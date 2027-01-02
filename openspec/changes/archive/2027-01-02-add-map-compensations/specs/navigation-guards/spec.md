# Spec Delta

## MODIFIED Requirements

### Requirement: Map prerequisite guard
The map items of Combustível and Ignição and the Lambda tab SHALL each require their own table in the
edit or in a reference; without it they SHALL render a notice with a link to the Arquivo tab instead of
their content. The Arquivo tab (`/mapa/arquivo`) SHALL NOT have this requirement, and the Mapa tab bar
and the item menu SHALL remain visible regardless of what is loaded.

#### Scenario: Accessing Mapa without a map
- **WHEN** the user navigates to `/mapa/ve`, `/mapa/ignition` or `/mapa/lambda` with nothing imported
  or read
- **THEN** the route renders a "no map loaded" notice with a link to `/mapa/arquivo`, the URL does
  not change, and the Mapa tab bar is still shown

#### Scenario: Table not loaded
- **WHEN** no source and no edit has the VE table and the user navigates to `/mapa/ve`
- **THEN** the route renders a notice that the VE table is not loaded, with a link to the Arquivo tab

#### Scenario: Arquivo tab has no prerequisite
- **WHEN** the user navigates to `/mapa/arquivo` without a map imported
- **THEN** the tab renders normally, acting as the entry point for importing a map

#### Scenario: Map removed while on Eficiência Volumétrica
- **WHEN** the map becomes unavailable while the user is on `/mapa/ve`
- **THEN** the route shows the same "no map loaded" notice instead of its content

## ADDED Requirements

### Requirement: Curve routes
The curves SHALL be at `/mapa/ve/clt`, `/mapa/ve/iat`, `/mapa/ve/partida`, `/mapa/ve/tempo-morto`,
`/mapa/ignition/clt`, `/mapa/ignition/iat` and `/mapa/ignition/dwell`. Each SHALL require only its own
curve in the edit or in a reference; without it it SHALL show a notice with a link to the Arquivo tab
and "Ler da ECU".

#### Scenario: Curve without the table
- **WHEN** only `#F30` is loaded and the user opens `/mapa/ve/clt`
- **THEN** the curve is shown

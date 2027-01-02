# Spec Delta

## MODIFIED Requirements

### Requirement: Tab label
The tab SHALL be labeled "Combustível" in the Mapa tab bar, and the VE table SHALL be its item "Mapa
VE", at the route `/mapa/ve`. Messages SHALL use "Combustível" for the tab and "Mapa VE" for the table.

#### Scenario: Tab bar label
- **WHEN** the user opens any Mapa route
- **THEN** the tab bar shows "Combustível", not "Eficiência Volumétrica"

### Requirement: Tab sections
The "Mapa VE" item SHALL present the reference, the edited map and the correction section, in that
order. The correction section SHALL always be present; before any run exists it SHALL explain how to
generate one, with a link to the Datalog screen (see `correction-runs`).

#### Scenario: No correction run yet
- **WHEN** no correction run exists
- **THEN** the section explains the "Gerar Correção" button of the Datalog screen and links to it

#### Scenario: After generating a run
- **WHEN** a run exists
- **THEN** the run selector and the correction tables are shown below the edited map

#### Scenario: Collapse state persists
- **WHEN** the user collapses or expands the reference
- **THEN** the state is remembered

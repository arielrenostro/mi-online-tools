# mapa-ve Specification

## Purpose
Lets the user view and manually edit the ECU's VE (fuel) map, informed by a read-only correction
heatmap (see `mapa-ve-correction`) computed entirely client-side from the active datalogs.

## Requirements

### Requirement: Editable map uses the shared editing contract
The editable map section SHALL follow the `heatmap-editing` capability's selection, keyboard,
inline/bulk-edit, clipboard, and undo/redo behavior, starting as a copy of the first map imported or copied from a reference (see `map-reference`).

#### Scenario: Editable map starts as a copy
- **WHEN** a map is first imported
- **THEN** the editable VE map's initial values equal the file reference's values exactly

### Requirement: Support chart alongside the tables
Each map section (reference and editable) SHALL be paired with a chart that mirrors the table's data
and stays selection-synchronized in both directions with the selection shared by every table of the
"Mapa VE" item (see `heatmap-editing`).

#### Scenario: Table selection reflected in chart
- **WHEN** the user selects one or more cells in any table of the "Mapa VE" item (reference, editable, or a
  correction table)
- **THEN** the corresponding points are highlighted in every map chart that is visible

#### Scenario: Chart selection reflected in table
- **WHEN** the user clicks a point, or draws a box selection, in a chart
- **THEN** the corresponding cells become the shared selection, shown in every table, and keyboard
  shortcuts of the editable table act on it immediately

#### Scenario: Orientation and dimensionality toggles
- **WHEN** the user switches the chart's orientation (MAP×RPM / RPM×MAP) or mode (2D / 3D)
- **THEN** the chart redraws accordingly, and the chosen orientation/mode is remembered across the
  session

#### Scenario: Resizable split
- **WHEN** the screen is wide and the user drags the handle between a table and its chart
- **THEN** their relative widths adjust, remembered across the session, within a fixed minimum and
  maximum ratio

#### Scenario: Narrow screen
- **WHEN** the section is narrow
- **THEN** the chart is below the table and there is no handle

### Requirement: Log-point overlay on the editable map
When logs and a time selection define an analysis window, the editable map's chart SHALL overlay
the actual datalog points as a scatter, and cells the correction snapshot (see
`mapa-ve-correction`) flags as having no data SHALL be visually flagged as uncorrectable.

#### Scenario: Points plotted at their real coordinates
- **WHEN** logs and a time window are available
- **THEN** each datalog point is plotted at its real RPM/MAP position, with visual density
  indicating how many points fall near that position

#### Scenario: Cell with zero log points
- **WHEN** a cell has no datalog points in the current window
- **THEN** the editable map flags that cell as having no correction data available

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

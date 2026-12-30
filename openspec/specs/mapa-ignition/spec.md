# mapa-ignition Specification

## Purpose
Describes the ignition (spark advance) map tab: manual-only editing of the ignition table, with its
original values and charts.

## Requirements

### Requirement: Manual editing layout
The Ignition tab SHALL present a read-only original map and an editable map, each with its chart, both
following the `heatmap-editing` contract and sharing one selection, with no auto-tuning control.

#### Scenario: No auto-tuning control
- **WHEN** the Ignition tab is open
- **THEN** no auto-tuning control is present; only manual editing and Reset are available

#### Scenario: Editing follows the shared contract
- **WHEN** the user edits an ignition cell
- **THEN** selection, keyboard shortcuts, inline/bulk edit, clipboard, and undo/redo behave exactly
  as specified in `heatmap-editing`

#### Scenario: Independent undo history
- **WHEN** the user undoes an edit while on the Ignition tab
- **THEN** only the Ignition table's own edit history is affected, independent of the VE and Lambda
  tables' histories

#### Scenario: Shared selection
- **WHEN** the user selects cells in the original table or in either chart
- **THEN** the same cells are selected in the editable table, and its shortcuts act on them

### Requirement: Values are raw integers with no scale conversion
Ignition cell values SHALL be displayed, edited, and stored as plain integers within a 0–100 range,
with no unit conversion.

#### Scenario: Editing an ignition cell
- **WHEN** the user edits an ignition cell to a value within 0–100
- **THEN** the stored, displayed, and edited value are the same integer, with no scaling applied

### Requirement: Edits are included in map export
Edited ignition values SHALL be included automatically in the exported map CSV (see
`map-import-export`), replacing the original ignition lines.

#### Scenario: Exporting after editing ignition
- **WHEN** the user has edited ignition cells and exports the map
- **THEN** the exported CSV's ignition lines reflect the edited values

### Requirement: Chart of the Ignition table
The charts of the Ignition tab SHALL name their value axis after the table, and editing by dragging a
point SHALL keep the precision of the displayed value.

#### Scenario: Axis name
- **WHEN** the Ignition tab is open
- **THEN** the charts' value axis reads "Ignição"

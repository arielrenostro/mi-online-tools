# Spec Delta

## REMOVED Requirements

### Requirement: Locked in v1
**Reason**: the tab is available for manual editing.
**Migration**: none.

## RENAMED Requirements

- FROM: `### Requirement: Predicted layout (manual editing only)`
- TO: `### Requirement: Manual editing layout`

## MODIFIED Requirements

### Requirement: Manual editing layout
The Lambda tab SHALL present a read-only original map and an editable map, each with its chart, both
following the `heatmap-editing` contract and sharing one selection, with no auto-tuning control.

#### Scenario: No auto-tuning control
- **WHEN** the Lambda tab is open
- **THEN** no auto-tuning control is present; only manual editing and Reset are available

#### Scenario: Independent undo history
- **WHEN** the user undoes an edit while on the Lambda tab
- **THEN** only the Lambda table's own edit history is affected, independent of the VE and Ignition
  tables' histories

#### Scenario: Shared selection
- **WHEN** the user selects cells in the original table or in either chart
- **THEN** the same cells are selected in the editable table, and its shortcuts act on them

## ADDED Requirements

### Requirement: Chart of the Lambda table
The charts of the Lambda tab SHALL name their value axis after the table, and editing by dragging a
point SHALL keep the precision of the displayed value.

#### Scenario: Axis name
- **WHEN** the Lambda tab is open
- **THEN** the charts' value axis reads "Lambda"

#### Scenario: Dragging a lambda point
- **WHEN** the user drags a point of the editable chart to 0.85
- **THEN** the cell is stored as 850, not rounded to a whole lambda

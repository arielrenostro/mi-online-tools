# Spec Delta

## MODIFIED Requirements

### Requirement: Manual editing layout
The Ignition tab SHALL present a read-only reference (see `map-reference`) and an editable map, each with
its chart, both following the `heatmap-editing` contract and sharing one selection, with no auto-tuning
control.

#### Scenario: No auto-tuning control
- **WHEN** the Ignition tab is open
- **THEN** no auto-tuning control is present; only manual editing and copying from the reference are
  available

#### Scenario: Editing follows the shared contract
- **WHEN** the user edits an ignition cell
- **THEN** selection, keyboard shortcuts, inline/bulk edit, clipboard, and undo/redo behave exactly
  as specified in `heatmap-editing`

#### Scenario: Independent undo history
- **WHEN** the user undoes an edit while on the Ignition tab
- **THEN** only the Ignition table's own edit history is affected

#### Scenario: Shared selection
- **WHEN** the user selects cells in the reference table or in either chart
- **THEN** the same cells are selected in the editable table, and its shortcuts act on them

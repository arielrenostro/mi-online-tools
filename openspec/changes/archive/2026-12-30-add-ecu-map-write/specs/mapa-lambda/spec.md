# Spec Delta

## MODIFIED Requirements

### Requirement: Manual editing layout
The Lambda tab SHALL present a read-only reference (see `map-reference`) and an editable map, each with
its chart, both following the `heatmap-editing` contract and sharing one selection, with no auto-tuning
control.

#### Scenario: No auto-tuning control
- **WHEN** the Lambda tab is open
- **THEN** no auto-tuning control is present; only manual editing and copying from the reference are
  available

#### Scenario: Independent undo history
- **WHEN** the user undoes an edit while on the Lambda tab
- **THEN** only the Lambda table's own edit history is affected

#### Scenario: Shared selection
- **WHEN** the user selects cells in the reference table or in either chart
- **THEN** the same cells are selected in the editable table, and its shortcuts act on them

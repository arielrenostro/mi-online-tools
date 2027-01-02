# Spec Delta

## MODIFIED Requirements

### Requirement: Icon toolbar for map editing actions
An editable map table SHALL show, on its tools line (see `design-system`), three actions: open the
adjustment dialog, interpolate horizontal and interpolate vertical. Undo and redo are in the map
toolbar (see `mapa-layout`). A curve SHALL show the same three actions, on its breakpoint and value columns.

#### Scenario: Toolbar visible only when editable
- **WHEN** the table is read-only
- **THEN** the table actions are not shown

#### Scenario: Opening the adjustment dialog
- **WHEN** the user clicks the adjustment icon
- **THEN** the same bulk-edit dialog that F2 opens is shown

#### Scenario: Interpolate icons run immediately
- **WHEN** the user clicks the interpolate horizontal or interpolate vertical icon
- **THEN** the corresponding interpolation runs immediately against the current selection, without
  opening the adjustment dialog

#### Scenario: Interpolate icons disabled below threshold
- **WHEN** the current selection does not span enough columns (for horizontal) or rows (for
  vertical) to have an interior cell
- **THEN** the respective icon is shown disabled

#### Scenario: Undo/redo icons reflect history availability
- **WHEN** no undo (or redo) history is available for the table being viewed
- **THEN** the map toolbar's icon is shown disabled; when available, clicking it undoes or redoes
  exactly as the keyboard shortcut would

## ADDED Requirements

### Requirement: No horizontal scroll with room for the columns
Beside its graph or above it, a 16x16 table SHALL NOT scroll horizontally while the screen has room
for its columns at the smallest font. The divider between table and graph SHALL stop at that width.

#### Scenario: Dragging the divider
- **WHEN** the user drags the divider to widen the graph as far as it goes
- **THEN** the table keeps all its columns visible, without a scroll bar

#### Scenario: Phone
- **WHEN** the screen is too narrow for 16 columns
- **THEN** the table scrolls horizontally

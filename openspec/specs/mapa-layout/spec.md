# mapa-layout Specification

## Purpose

Defines the anatomy every Mapa tab that edits values follows, so that the same action is in the same
place on every screen.

## Requirements

### Requirement: Screen anatomy
Every Mapa tab that edits values SHALL show, in this order, the map toolbar, the editable content and
the tab's extra sections. A tab with several items SHALL show the item menu of `design-system` at the
left of all of them on a wide screen and above the toolbar on a narrow one. The menu, the tools line
and the place of the chart SHALL follow `design-system`.

#### Scenario: VE
- **WHEN** the user opens "Mapa VE" in Combustível
- **THEN** it shows the menu, the toolbar, then the reference section and the edited map with its
  tools line, then the correction

#### Scenario: Phone
- **WHEN** the screen is narrow and the user scrolls down
- **THEN** the item strip scrolls away and the toolbar stays visible

### Requirement: Map toolbar
The toolbar SHALL hold, in this order, the "ECU"/"Arquivo" choice, the reference origin and time,
"Copiar referência", "Ler da ECU", "Gravar na ECU", undo and redo, and SHALL stay visible while the
tab scrolls. No other part of the tab SHALL repeat these actions.

#### Scenario: Phone
- **WHEN** the toolbar is shown on a phone
- **THEN** "Copiar referência" reads "Copiar" and every button is visible

#### Scenario: Scrolled down
- **WHEN** the user scrolls to the end of a tab
- **THEN** "Gravar na ECU" is still visible

#### Scenario: Reference collapsed
- **WHEN** the reference section is collapsed
- **THEN** the choice and the origin stay visible in the toolbar

### Requirement: Undo in the toolbar
Undo and redo SHALL be in the map toolbar, not in the table's own tools.

#### Scenario: VE table
- **WHEN** the VE table is being edited
- **THEN** its tools show adjust and interpolate, and undo and redo are in the toolbar

### Requirement: Reference of curves and single fields
Curves and single fields SHALL show the reference in place: a dashed line on the graph and the
reference value beside a differing field. A value starting or stopping to differ SHALL NOT move other
content.

#### Scenario: Editing a field
- **WHEN** a field starts differing from the reference
- **THEN** "ref" appears in the space already kept for it

### Requirement: Reference of 16x16 tables
A 16x16 table SHALL show its reference in a collapsible read-only section "Comparar com a referência",
above the edited map, closed by default and remembered.

#### Scenario: First visit
- **WHEN** the user opens a table tab with a table being edited for the first time
- **THEN** the section is closed

### Requirement: Narrow layout
On a narrow screen blocks SHALL be in one column and a graph SHALL NOT sit beside its table. Small
tables MAY be transposed.

#### Scenario: VE on a phone
- **WHEN** the VE tab is shown on a phone
- **THEN** the chart is below the table

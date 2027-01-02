# design-system Specification

## Purpose

Defines the visual tokens and base components every screen is built from, shared in identity with the
MI Dashboard Android app.

## Requirements

### Requirement: Dark theme tokens
The app SHALL use a single dark theme with these named colors: base surface `#0B0E11`, elevated
surface `#161B21`, hairline `#242B33`, primary text `#ECEFF1`, secondary text `#9AA5AD`, label text
`#7C868E`, accent `#FFB300`, connected `#00E676`, error `#FF1744` and warning `#FF6D00`.

#### Scenario: Any screen
- **WHEN** the user opens any screen
- **THEN** surfaces, text and interactive elements use these colors

### Requirement: Accent marks interaction only
The accent color SHALL be used only for elements that are interactive, selected or focused, and SHALL
NOT color a telemetry value. Text or icons on an accent fill SHALL be dark.

#### Scenario: Primary button
- **WHEN** a primary button is shown
- **THEN** it is filled with the accent color and its label is dark

### Requirement: Value states are separate from interface colors
Telemetry values SHALL have their own states (normal, caution, alarm, no data), defined independently
of the interface error and warning colors. No state SHALL be told apart by color alone.

#### Scenario: Stale values
- **WHEN** values on screen stop being updated
- **THEN** they are shown in the no-data treatment and the screen says so in text or with an icon

### Requirement: Named scales
Spacing SHALL use 4, 8, 12, 16 and 24 px, corner radius 6, 8 and 16 px, and there SHALL be two
densities: glance (48 px numbers, 56 px touch targets) for reading inside the vehicle and dense (18 px
numbers, 40 px touch targets) for editing and configuration.

#### Scenario: Reading in the vehicle
- **WHEN** the user is on Painéis
- **THEN** values and controls follow the glance density

### Requirement: Base components
The app's structure and the screens it introduces SHALL be built from one set of components:
navigation bar and rail, title bar, navigation card, buttons (primary, secondary, text), list row,
section header, status chip, value cell, dialog, text field, select, switch and empty state.

#### Scenario: Same control on two screens
- **WHEN** two new screens show the same kind of control
- **THEN** it looks and behaves the same on both

### Requirement: Keyboard focus is visible
Every interactive component SHALL show a visible focus indication when reached by keyboard.

#### Scenario: Tabbing through the navigation
- **WHEN** the user moves through the destinations with the keyboard
- **THEN** the focused one is visibly marked

### Requirement: Messages are toasts
The result of an action, success or failure, SHALL be told in a toast and SHALL NOT add a card or
banner to the screen. An exception SHALL be made only when the user authorizes that specific case. An
error toast SHALL stay until it is closed; the others close by themselves.

Messages describing a state that still holds, authorized to stay on screen, are:
- the different-axes notice of the reference and the incompatible correction notices;
- "Conecte na tela ECU" on the Geral tab and the stale-data banner of Painéis;
- the engine phase, datalog recording and ECU connection status;
- input errors and warnings marked on the field itself, on any screen or dialog.

#### Scenario: Writing to the ECU
- **WHEN** the map is written to the ECU RAM
- **THEN** an informative toast says so and the screen gets no card

#### Scenario: Failure
- **WHEN** the ECU does not confirm a line
- **THEN** an error toast names it and stays until closed

### Requirement: Subject with several items
A subject made of several related contents (a main table and its tables or curves) SHALL be one tab
with a menu of items, and SHALL NOT use a second level of tabs. Each item of the menu SHALL show a
thumbnail of its content. Each item SHALL read, write and undo only its own content. The tab SHALL
open the item last used.

#### Scenario: Seeing the shapes
- **WHEN** the user opens a tab with a menu of items
- **THEN** every item shows its name and a thumbnail, without being opened

#### Scenario: Item not loaded
- **WHEN** an item has no content yet
- **THEN** it stays in the menu with an empty thumbnail and opens editable

### Requirement: Item menu by screen width
The item menu SHALL be a column at the left of the content on a wide screen (`lg` and above), and a
horizontally scrolling strip above the content on a narrower one, with the current item visible.

#### Scenario: Phone
- **WHEN** the screen is narrow and the current item is the last one
- **THEN** the strip is scrolled so that it is visible

### Requirement: Values with a chart
Where a table or a group of fields has a chart, the values SHALL be at the left of the chart. When
there is no width for both, the chart SHALL be below the values, never above them.

#### Scenario: Phone
- **WHEN** a curve, a 16x16 table or a ramp is shown on a phone
- **THEN** the table or the fields come first and the chart is below

### Requirement: Table actions and chart switches
The actions of an editable table and the switches of its chart SHALL be in one line, each group over
the object it acts on. When the chart is below the table, each group SHALL stay with its own object.
Only the actions and switches that apply to the content SHALL be shown. Actions of the whole screen
(reference, reading, writing, undo) SHALL NOT be in this line.

#### Scenario: Side by side
- **WHEN** table and chart are side by side
- **THEN** the table actions and the chart switches are on the same line

#### Scenario: Stacked
- **WHEN** the chart is below the table
- **THEN** the table actions are above the table and the chart switches are above the chart

#### Scenario: Curve
- **WHEN** the content is a curve
- **THEN** the table actions of the maps are shown, and no chart switch

### Requirement: Curve table
A curve SHALL be edited in a vertical table, one row per point, with the columns breakpoint and value
as cells of the same table used by the 16x16 tables, with all its shortcuts on both columns. The value
cells SHALL be coloured by value.
The table SHALL be only as wide as its values need, and its graph SHALL take the rest. The graph SHALL
look like the 2D chart of the 16x16 tables (background, grid, named axes, square points coloured by
value, the selected rows highlighted), and a curve SHALL NOT be framed in a card. Side by side, the table and
the graph SHALL have the same height.

#### Scenario: Eight points
- **WHEN** a curve of 8 points is shown on a wide or a narrow screen
- **THEN** the table has 8 rows

### Requirement: Small loose settings share a screen
Loose settings that are each only a few fields or a small graph SHALL be blocks of one screen with one
toolbar, and SHALL NOT be split behind a menu of items or a section list.

#### Scenario: Engine settings
- **WHEN** the user opens "Ajustes do motor"
- **THEN** all its blocks are on the same screen, with no menu

# Spec Delta

## ADDED Requirements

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
- **THEN** it stays in the menu with an empty thumbnail and opens a notice saying how to load it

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

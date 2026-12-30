# map-import-export Specification

## Purpose
Parses the MasterInjection ECU map CSV into the three MAP×RPM tables the app edits (VE, ignition,
lambda target), and exports an updated CSV back into the original ECU format — entirely in the
browser, without any backend involvement.

## Requirements

### Requirement: Map CSV import produces aligned tables
Importing a map CSV SHALL read whichever of the VE (fuel), ignition and lambda-target tables the
file holds completely, all sharing the RPM and MAP breakpoints read from the file, regardless of how
many breakpoints it defines.

#### Scenario: Valid map CSV imported
- **WHEN** the user selects a MasterInjection map CSV holding the three tables
- **THEN** the app parses it into VE, ignition, and lambda-target tables sharing the same RPM
  (columns) and MAP (rows) breakpoints, and any other line in the file is preserved for later
  export

#### Scenario: Non-standard breakpoint count
- **WHEN** the imported CSV declares a different number of breakpoints than the current default
- **THEN** the app builds tables sized to that file's breakpoint count instead of assuming a fixed
  dimension

#### Scenario: File with only some tables
- **WHEN** the file has the breakpoints and every row of the VE table, and no ignition or
  lambda-target row
- **THEN** the file is accepted and offers only VE

#### Scenario: Incomplete table
- **WHEN** a table has only some of its rows, or a row whose number of values differs from the
  number of RPM breakpoints
- **THEN** that table is not offered, the user is told it is incomplete, and the complete tables are
  still offered

#### Scenario: Nothing to import
- **WHEN** the file lacks the RPM or MAP breakpoints, or has no complete table
- **THEN** the import fails with an error message and the loaded map is unchanged

### Requirement: Map rows display largest MAP on top
Regardless of the order breakpoints appear in the file, the app SHALL display and let the user
interact with MAP rows ordered from largest MAP (top) to smallest (bottom).

#### Scenario: Ascending file order
- **WHEN** the source CSV lists MAP breakpoints in ascending order
- **THEN** the table the user sees still lists the largest MAP value in the top row

### Requirement: Per-table value ranges and display conversion
Each of the three tables SHALL enforce its own valid value range, and the lambda-target table
SHALL be displayed and edited as a decimal while stored as a scaled integer.

#### Scenario: VE value range
- **WHEN** a VE cell is set to a value outside 100–9999
- **THEN** the app does not accept the value as-is (see `heatmap-editing` for the interaction)

#### Scenario: Lambda target display conversion
- **WHEN** the stored lambda-target cell value is `1000`
- **THEN** the table displays and accepts edits to it as `1.00`, and any edit is converted back to
  the stored integer scale

### Requirement: Client-side CSV export
The app SHALL export the loaded map as a downloadable CSV built on the base file, the last file that
replaced the whole map: the lines of each loaded table carry its current values, whatever its origin,
and every other line stays as in the base file.

#### Scenario: Export unavailable without a map
- **WHEN** no map has been imported
- **THEN** the export control is not shown (see `mapa-arquivo`)

#### Scenario: Export with a map
- **WHEN** a map is loaded and the user activates export
- **THEN** the browser immediately downloads a CSV named after the base file with a `_tuned`
  suffix, containing the current editable values for the loaded tables and the original content for
  every other line, with no intermediate dialog

#### Scenario: Table taken from another file
- **WHEN** the map was loaded from file A, then VE alone was imported from file B
- **THEN** the export is file A with the VE lines replaced by the current VE values

#### Scenario: Table absent from the base file
- **WHEN** a loaded table has no lines in the base file
- **THEN** its rows are added at the end of the exported file

#### Scenario: Table not loaded
- **WHEN** the base file holds lines of a table the user did not import
- **THEN** those lines are exported as they are in the base file

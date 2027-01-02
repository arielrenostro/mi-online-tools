# Spec Delta

## MODIFIED Requirements

### Requirement: Client-side CSV export
The app SHALL export the edited map as a downloadable CSV built on the file reference's base file: the
axis lines, the lines of each edited table and the positions of each edited settings group carry the
edit's values, and everything else stays as in the base file.

#### Scenario: Export unavailable without a map
- **WHEN** nothing is being edited
- **THEN** the export control is not shown (see `mapa-arquivo`)

#### Scenario: Export with a map
- **WHEN** a map is being edited and the user activates export
- **THEN** the browser immediately downloads a CSV named after the base file with a `_tuned`
  suffix, containing the edited values and the original content for every other line, with no
  intermediate dialog

#### Scenario: Table taken from another file
- **WHEN** the file reference was loaded from file A, then VE alone was imported from file B
- **THEN** the export is file A with the VE lines replaced by the edited VE values

#### Scenario: Table absent from the base file
- **WHEN** an edited table has no lines in the base file
- **THEN** its rows are added at the end of the exported file

#### Scenario: Table not loaded
- **WHEN** the base file holds lines of a table that is not being edited
- **THEN** those lines are exported as they are in the base file

#### Scenario: Shared line
- **WHEN** only RPM control is edited
- **THEN** `#X02` keeps every other position of the base file

## ADDED Requirements

### Requirement: Settings line absent from the base file
When the base file lacks a line of an edited group, the export SHALL use the whole line last read from
the ECU with the edited positions. Without one, the line SHALL be left out and the user told.

#### Scenario: Never padded
- **WHEN** neither the base file nor an ECU reading has `#X05`
- **THEN** the export has no `#X05` line and a toast says acceleration was not exported

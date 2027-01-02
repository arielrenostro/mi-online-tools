# Spec Delta

## MODIFIED Requirements

### Requirement: Client-side CSV export
The app SHALL export the edited map as a downloadable CSV built on the file reference's base file: the
axis lines and the lines of each edited table carry the edit's values, and every other line stays as in
the base file.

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

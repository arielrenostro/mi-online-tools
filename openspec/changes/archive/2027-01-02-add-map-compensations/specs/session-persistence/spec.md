# Spec Delta

## ADDED Requirements

### Requirement: Compensations persist
A reload SHALL restore the curves of both references and of the edit, and the item last used in
Combustível and in Ignição. For a saved map without them, each reference SHALL get them from the lines
it already keeps, and the edit SHALL get none until the user copies it.

#### Scenario: Map saved before curves
- **WHEN** the app starts after the update with a saved map imported from a complete file
- **THEN** the seven curves are in the file reference and not in the edit

## MODIFIED Requirements

### Requirement: Settings persist
A reload SHALL restore the settings groups of both references and of the edit. For a map saved before
a group existed, each reference SHALL get it from the lines it already keeps (the saved base file, or
the lines read from the ECU), and the edit SHALL get none until the user copies it. A group left out
of a later import or reading SHALL stay out.

#### Scenario: Reload with edits
- **WHEN** the user edits Shift Light and reloads
- **THEN** the edited value is there

#### Scenario: Map saved before settings
- **WHEN** the app starts after the update with a saved map imported from a complete file
- **THEN** every group appears in the file reference and not in the edit

#### Scenario: Map saved with only two groups
- **WHEN** the saved map has acceleration and RPM control, with edits, and the app starts
- **THEN** those stay as saved and Injeção appears in the references, not in the edit

#### Scenario: Group left out at import
- **WHEN** the user imports a file selecting only Injeção and reloads
- **THEN** Partida is not added to the file reference

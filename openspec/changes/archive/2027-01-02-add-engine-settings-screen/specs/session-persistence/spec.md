# Spec Delta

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
- **THEN** those stay as saved and Combustível appears in the references, not in the edit

#### Scenario: Group left out at import
- **WHEN** the user imports a file selecting only Combustível and reloads
- **THEN** Partida is not added to the file reference

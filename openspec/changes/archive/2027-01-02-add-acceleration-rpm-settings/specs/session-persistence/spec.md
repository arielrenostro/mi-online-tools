# Spec Delta

## ADDED Requirements

### Requirement: Settings persist
A reload SHALL restore the settings groups of both references and of the edit. For a map saved before
this feature, the file reference SHALL get the groups from its saved base file, and the edit SHALL get
none until the user copies them.

#### Scenario: Reload with edits
- **WHEN** the user edits Shift Light and reloads
- **THEN** the edited value is there

#### Scenario: Map saved before settings
- **WHEN** the app starts after the update with a saved map imported from a complete file
- **THEN** both groups appear in the file reference and not in the edit

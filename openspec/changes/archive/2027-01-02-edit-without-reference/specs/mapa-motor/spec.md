# Spec Delta

## MODIFIED Requirements

### Requirement: Section navigation
On a wide screen the sections SHALL be in a list beside the content. On a narrow screen they SHALL be
in a selector above the content. Every section SHALL be listed whether or not its settings are loaded.

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** a selector shows the current section and choosing another opens it

#### Scenario: Nothing loaded
- **WHEN** no map is imported or read
- **THEN** all six sections can be opened and edited

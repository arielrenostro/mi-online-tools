# Spec Delta

## MODIFIED Requirements

### Requirement: Settings tabs prerequisite
Each section under `/mapa/motor` SHALL require its settings group in the edit or in a reference;
without it the section SHALL render a notice with a link to the Arquivo tab and "Ler da ECU", keeping
the section navigation.

#### Scenario: Group not loaded
- **WHEN** the user opens `/mapa/motor/rotacao` without the group
- **THEN** the notice offers the link and the reading, and the URL does not change

## ADDED Requirements

### Requirement: Former settings addresses
`/mapa/aceleracao` and `/mapa/rotacao` SHALL redirect to the section of the same name under
`/mapa/motor`.

#### Scenario: Bookmark
- **WHEN** the user opens `#/mapa/rotacao`
- **THEN** the app shows `#/mapa/motor/rotacao`

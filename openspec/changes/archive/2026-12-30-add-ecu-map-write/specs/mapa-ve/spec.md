# Spec Delta

## REMOVED Requirements

### Requirement: Resetting the editable map
**Reason**: Reset is now copying from a chosen reference.
**Migration**: Use "Copiar para edição" (`map-reference`).

### Requirement: Correction section is always present
**Reason**: The first section is now the reference.
**Migration**: See "Tab sections".

## ADDED Requirements

### Requirement: Tab sections
The Eficiência Volumétrica tab SHALL present the reference, the edited map and the correction section,
in that order. The correction section SHALL always be present; before any run exists it SHALL explain
how to generate one, with a link to the Datalog screen (see `correction-runs`).

#### Scenario: No correction run yet
- **WHEN** no correction run exists
- **THEN** the section explains the "Gerar Correção" button of the Datalog screen and links to it

#### Scenario: After generating a run
- **WHEN** a run exists
- **THEN** the run selector and the correction tables are shown below the edited map

#### Scenario: Collapse state persists
- **WHEN** the user collapses or expands the reference
- **THEN** the state is remembered

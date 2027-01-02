# Spec Delta

## ADDED Requirements

### Requirement: Boost row in the Geral tab
The import selection and "O que está carregado" SHALL show "Controle de boost", covering the three
boost groups. "Copiar para a edição", "Ler tudo da ECU", "Gravar tudo na ECU" and "Remover mapa"
SHALL include them.

#### Scenario: Importing boost only
- **WHEN** the user selects only "Controle de boost"
- **THEN** only the boost groups of the file reference change

#### Scenario: File with part of the lines
- **WHEN** the file has `#X10` and no `#G03`
- **THEN** the item is offered and takes the groups whose lines are all there

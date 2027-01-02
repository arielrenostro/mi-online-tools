# Spec Delta

## MODIFIED Requirements

### Requirement: Settings groups in the Geral tab
"Injeção", "Partida", "Ac. Rápida", "Rotação", "Sensores" and "Câmbio" SHALL appear as items of
the import selection and as rows of "O que está carregado", and "Copiar para a edição", "Ler tudo da
ECU", "Gravar tudo na ECU" and "Remover mapa" SHALL include them.

#### Scenario: Importing only acceleration
- **WHEN** the user selects only "Ac. Rápida" in the import dialog
- **THEN** only that group of the file reference changes

#### Scenario: Removing
- **WHEN** the map is removed
- **THEN** every group is discarded with it

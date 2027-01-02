# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Combustível and Partida sections`
- TO: `### Requirement: Injeção and Partida sections`

## MODIFIED Requirements

### Requirement: Ajustes do motor tab
Mapa SHALL have an "Ajustes do motor" tab, after Lambda, with the sections Injeção, Partida,
Ac. Rápida, Rotação, Sensores and Outros, in that order, each at its own address under `/mapa/motor`.
Opening the tab SHALL show the section last used, or Injeção.

#### Scenario: Coming back
- **WHEN** the user leaves the Sensores section for VE and opens "Ajustes do motor" again
- **THEN** Sensores is shown

#### Scenario: First visit
- **WHEN** the user opens the tab for the first time
- **THEN** Injeção is shown

### Requirement: Injeção and Partida sections
Injeção SHALL show "Pulso base" (us), "Ângulo de injeção" (° APMS) and "Timer da bomba" (x 0,1 s)
in a block "Injeção", and "Cut off in" and "Cut off out" (RPM) in a block "Cut off". Partida SHALL show
"Pulso de partida" (us) and "Dwell adicional" (us).

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** Injeção shows 9400, 6, 0, 2000 and 1750, and Partida shows 6700 and 8000

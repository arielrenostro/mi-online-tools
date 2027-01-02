# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Sensores and Outros sections`
- TO: `### Requirement: Sensores and Câmbio sections`

## MODIFIED Requirements

### Requirement: Ajustes do motor tab
Mapa SHALL have an "Ajustes do motor" tab, after Lambda, with the sections Injeção, Partida,
Ac. Rápida, Rotação, Sensores and Câmbio, in that order, each at its own address under `/mapa/motor`.
Opening the tab SHALL show the section last used, or Injeção.

#### Scenario: Coming back
- **WHEN** the user leaves the Sensores section for VE and opens "Ajustes do motor" again
- **THEN** Sensores is shown

#### Scenario: First visit
- **WHEN** the user opens the tab for the first time
- **THEN** Injeção is shown

### Requirement: Sensores and Câmbio sections
Sensores SHALL show "Offset de ignição" (°) and "Borda do sinal" in a block "Sensor de rotação", and
"Valor cilindro 1" in a block "Sensor de fase". Borda do sinal SHALL be a choice between "Negativo"
and "Positivo", and Valor cilindro 1 among those and "Semi Sequencial". Câmbio SHALL show "Divisor de
velocidade" and, in a block "Vel @ 3000 RPM", the fields "1ª marcha" to "6ª marcha" (km/h), in that
order.

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** Sensores shows 117, Negativo and Negativo, and Câmbio shows 1960 and, from 1ª to 6ª, 20,
  39, 57, 75, 95 and 0

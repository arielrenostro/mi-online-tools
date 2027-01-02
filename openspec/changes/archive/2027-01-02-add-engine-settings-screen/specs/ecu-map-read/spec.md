# Spec Delta

## MODIFIED Requirements

### Requirement: Reading settings
"Ler da ECU" on a section of "Ajustes do motor" SHALL read, with no axes: `#X02` on Combustível,
Partida and Outros; `#X02` and `#X05` on Sensores and Ac. Rápida; `#X02` and `#X01` on Rotação. A group
SHALL enter the ECU reference only when all its lines are answered with 16 integers, and only the
groups asked for SHALL change.

#### Scenario: Reading acceleration
- **WHEN** the user reads on Ac. Rápida
- **THEN** 2 lines are requested and the edit does not change

#### Scenario: Reading one section
- **WHEN** the user reads on Combustível
- **THEN** only `#X02` is requested and the other groups of the ECU reference do not change

#### Scenario: One line missing
- **WHEN** "Ler tudo" gets no answer for `#X01`
- **THEN** RPM control is reported as not read and the rest is applied

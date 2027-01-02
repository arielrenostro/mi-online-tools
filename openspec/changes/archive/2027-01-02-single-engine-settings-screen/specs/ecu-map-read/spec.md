# Spec Delta

## MODIFIED Requirements

### Requirement: Reading settings
"Ler da ECU" on "Ajustes do motor" SHALL read `#X01`, `#X02`, `#X05` and `#G02`, with no axes. A
group SHALL enter the ECU reference only when all its lines are answered with 16 integers, and only
the groups asked for SHALL change.

#### Scenario: Reading acceleration
- **WHEN** the user reads on "Ajustes do motor"
- **THEN** those 4 lines are requested once each and the edit does not change

#### Scenario: Reading one section
- **WHEN** the user reads on "Ajustes do motor"
- **THEN** all its blocks are read at once, and the curves and tables of the ECU reference do not change

#### Scenario: Reading Câmbio in the simulator
- **WHEN** the simulator is active and the user reads on "Ajustes do motor"
- **THEN** `#X02` and `#G02` are answered and the sample speeds are in the ECU reference

#### Scenario: One line missing
- **WHEN** "Ler tudo" gets no answer for `#X01`
- **THEN** RPM control is reported as not read and the rest is applied

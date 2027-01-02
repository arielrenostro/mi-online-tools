# Spec Delta

## ADDED Requirements

### Requirement: RPM axis for the boost items
Reading "Por marcha", "Por rotação" or "Overboost" SHALL also read `#I20`, only to show the RPM of the
columns: it SHALL NOT change any table or the edit, and without an answer the item SHALL still be
applied.

#### Scenario: Only boost read
- **WHEN** nothing else is loaded and the user reads on "Por rotação"
- **THEN** `#X09` and `#I20` are requested and the rows show the RPM values


### Requirement: Reading boost
"Ler da ECU" on a Boost item SHALL read `#G03` to `#G08` on "Por marcha", `#X09` on
"Por rotação", `#G02` and `#X08` on "Overboost" and `#X10` on "Controle". Only that group of the ECU reference SHALL change.
The simulator SHALL answer these lines with the sample values.

#### Scenario: Reading the control
- **WHEN** the user reads on "Controle"
- **THEN** only `#X10` is requested and the edit does not change

#### Scenario: One target line missing
- **WHEN** `#G05` gets no answer
- **THEN** "Por marcha" is reported as not read and keeps its previous content

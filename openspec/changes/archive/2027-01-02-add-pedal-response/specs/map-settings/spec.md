# Spec Delta

## ADDED Requirements

### Requirement: Pedal response fields and places
The pedal response SHALL be one settings group made of the whole `#T03` line: positions 1 to 8 are
the throttle opening of "Modo 1" and 9 to 16 of "Modo 2", in %, as in the file. Without a reference,
both curves SHALL start as 0, 14, 28, 42, 57, 71, 85, 100.

#### Scenario: Sample line
- **WHEN** the file has `#T03;0;4;7;10;25;50;73;100;0;7;20;40;69;80;90;100`
- **THEN** Modo 1 is 0 to 100 through 4, 7, 10, 25, 50, 73 and Modo 2 through 7, 20, 40, 69, 80, 90

#### Scenario: From nothing
- **WHEN** nothing is loaded and the user opens "Acelerador"
- **THEN** both curves are linear and nothing is being edited

#### Scenario: File without T03
- **WHEN** the imported file has no `#T03`
- **THEN** the pedal response is not offered by that file

### Requirement: Pedal response validation
A throttle value below 0 or above 100 SHALL be marked on the cell and SHALL block writing and
exporting. A value below the previous one of the same curve SHALL be marked as a warning and SHALL
NOT block anything.

#### Scenario: Above 100
- **WHEN** the user types 120
- **THEN** the cell is marked and "Gravar na ECU" sends nothing, with a toast

#### Scenario: Descending curve
- **WHEN** the third point of Modo 2 is below the second
- **THEN** the cell shows a warning and writing is allowed

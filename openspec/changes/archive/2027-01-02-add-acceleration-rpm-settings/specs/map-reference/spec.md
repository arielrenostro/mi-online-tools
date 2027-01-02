# Spec Delta

## MODIFIED Requirements

### Requirement: Read and copy from the ECU screen
The ECU screen SHALL offer "Copiar tudo para edição", enabled only while the Master is streaming.
After a confirmation it reads the axes, the three tables and the settings lines, updates the ECU
reference and replaces the edit with them.

#### Scenario: Complete reading
- **WHEN** the user confirms and every line is answered
- **THEN** the edit and the ECU reference hold the ECU axes, tables and settings, without leaving the
  screen

#### Scenario: Incomplete reading
- **WHEN** a table or a settings group is not answered
- **THEN** the edit does not change and the user is told

#### Scenario: Cancelling
- **WHEN** the user cancels the confirmation
- **THEN** nothing is read

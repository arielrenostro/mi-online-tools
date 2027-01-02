# Spec Delta

## REMOVED Requirements

### Requirement: Applying a reading
**Reason**: A reading no longer touches the edit, so there is nothing to choose.
**Migration**: See "A reading updates the ECU reference"; use "Copiar para edição" to edit it.

## ADDED Requirements

### Requirement: A reading updates the ECU reference
A complete reading SHALL be stored directly in the ECU reference, without any dialog, recording the
time per table. It SHALL NOT change the file reference or the edit. When the ECU axes differ from the
stored ones, ECU tables not read in it SHALL be discarded.

#### Scenario: Reading over edits
- **WHEN** VE has edits and VE is read
- **THEN** the ECU reference gets the new VE and the edits stay

#### Scenario: Axes changed
- **WHEN** the ECU reference has Ignition, the ECU axes changed and VE is read
- **THEN** the ECU reference has VE on the new axes and no Ignition

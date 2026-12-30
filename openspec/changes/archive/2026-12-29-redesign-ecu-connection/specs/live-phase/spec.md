# Spec Delta

## MODIFIED Requirements

### Requirement: Phase display
While the Master is connected, the ECU screen SHALL show the engine phase reported by the ECU,
in a "Fase" section: `Negativa`, `Positiva` or `—`
when unknown.

#### Scenario: Known phase
- **WHEN** the ECU reports a parameter block with phase value 0 or 1
- **THEN** the section shows `Negativa` or `Positiva` respectively

#### Scenario: Unexpected value
- **WHEN** the block has any other phase value, such as 2
- **THEN** the section shows `—` and inverting is not offered

#### Scenario: Master not connected
- **WHEN** the Master is not connected, even if signal values are still on screen
- **THEN** no phase is shown

#### Scenario: Phase not read yet
- **WHEN** the Master is connected and the phase is unknown
- **THEN** no inversion button is shown, not even disabled

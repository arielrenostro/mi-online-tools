# Spec Delta

## MODIFIED Requirements

### Requirement: Fixed panel at the top of the live section
While there is a connection to the Master, or values already received, the live section SHALL show
a panel above everything else in the section, including the signal list. The user SHALL NOT be
able to configure it.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the panel comes first, followed by the full signal list, the engine phase and the
  "Conexão" section, reachable by scrolling

#### Scenario: Never connected
- **WHEN** there is no connection to the Master and no value was received
- **THEN** no panel is shown

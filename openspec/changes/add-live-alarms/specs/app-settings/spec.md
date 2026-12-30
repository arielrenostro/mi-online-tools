## ADDED Requirements

### Requirement: Alarm silence time
Configurações SHALL offer how long a silenced alarm stays silent, in seconds, 30 by default, limited
to 5 to 600.

#### Scenario: Out of range
- **WHEN** the user types 1000 and leaves the field
- **THEN** 600 is kept and shown

# Spec Delta

## ADDED Requirements

### Requirement: Phase commands share the exchange queue
Phase reading and inversion SHALL run through the same queue as every other command, with the
streaming paused, keeping their own rules of double read, echo and read back.

#### Scenario: Inversion during a map reading
- **WHEN** the user confirms an inversion while a map is being read
- **THEN** the inversion runs after the reading, in the same pause

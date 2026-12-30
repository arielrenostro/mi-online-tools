## ADDED Requirements

### Requirement: Alarms persistence
The alarms and the silence time SHALL survive a reload. Unreadable entries SHALL be discarded one by
one without breaking the screen, and a refused write SHALL leave the screen unchanged.

#### Scenario: Corrupted entry
- **WHEN** one saved alarm is malformed
- **THEN** the others are restored

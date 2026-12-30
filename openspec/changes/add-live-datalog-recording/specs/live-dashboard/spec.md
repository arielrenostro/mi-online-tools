## ADDED Requirements

### Requirement: Recording control on Painéis
Painéis SHALL have a compact recording control (start, pause or resume, stop and elapsed time), also
in immersive mode and with the navigation hidden, covering no widget.

#### Scenario: Immersive
- **WHEN** Painéis is in immersive mode
- **THEN** the control is visible above the grid and works

#### Scenario: Not streaming
- **WHEN** there is no recording and the Master is not streaming
- **THEN** the control is not shown

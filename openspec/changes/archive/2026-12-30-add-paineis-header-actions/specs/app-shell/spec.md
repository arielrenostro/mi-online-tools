# Spec Delta

## ADDED Requirements

### Requirement: Recording button on Painéis
The title bar of Painéis SHALL offer one recording button whose action follows the recording state:
"Iniciar gravação" when none is open, "Pausar gravação" while recording and "Retomar gravação" while
paused. Each state SHALL be distinguishable by icon, not by color alone. "Iniciar gravação" SHALL be
disabled while the Master is not streaming. It SHALL act on the same recording as Gravações.

#### Scenario: Start and pause without leaving
- **WHEN** the Master is streaming and the user activates the button twice
- **THEN** a recording starts and is then paused, and Painéis stays on screen

#### Scenario: Resume
- **WHEN** a recording is paused and the user activates the button
- **THEN** the same recording continues

#### Scenario: No data
- **WHEN** no recording is open and the Master is not streaming
- **THEN** the button is shown disabled

#### Scenario: Automatic recording
- **WHEN** a recording started by itself and the user opens Painéis
- **THEN** the button offers "Pausar gravação"

### Requirement: Alarms shortcut on Painéis
The title bar of Painéis SHALL offer "Alarmes", with a bell icon, opening the alarm list. It SHALL be
available without a connection.

#### Scenario: Opening from Painéis
- **WHEN** the user activates the bell
- **THEN** the alarm list is shown

## MODIFIED Requirements

### Requirement: Alarm screens and layer
The alarm list SHALL go back to Painéis when opened from its title bar and to Telemetria otherwise,
and the alarm editor to the list, both belonging to Telemetria. The shell SHALL host the alarm cards
below the title bar, over the content of every screen (see `live-alarms`); they may cover the bottom
navigation.

#### Scenario: Coming back to Telemetria
- **WHEN** the user leaves the alarm list for Mapas and then activates Telemetria
- **THEN** the alarm list is shown

#### Scenario: Back to Painéis
- **WHEN** the user opens the list from Painéis, edits an alarm, returns to the list and activates back
- **THEN** Painéis is shown

#### Scenario: Back to Telemetria
- **WHEN** the user opens the list from the Telemetria card and activates back
- **THEN** the Telemetria screen is shown

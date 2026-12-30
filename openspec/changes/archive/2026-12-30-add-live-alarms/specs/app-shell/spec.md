## MODIFIED Requirements

### Requirement: Telemetria screen
The Telemetria screen SHALL present a card for Painéis, a card for Gravações, a card for Datalog and
a card for Alarmes, in this order, each with an icon, a title and a short description.

#### Scenario: Opening a card
- **WHEN** the user taps "Painéis", "Gravações", "Datalog" or "Alarmes"
- **THEN** the app opens Painéis, Gravações (see `datalog-recordings`), Datalog on the tab last
  used, or Alarmes (see `live-alarms`)

## ADDED Requirements

### Requirement: Alarm screens and layer
The alarm list SHALL go back to Telemetria and the alarm editor to the list, both belonging to
Telemetria. The shell SHALL host the alarm cards below the title bar, over the content of every
screen (see `live-alarms`); they may cover the bottom navigation.

#### Scenario: Coming back to Telemetria
- **WHEN** the user leaves the alarm list for Mapas and then activates Telemetria
- **THEN** the alarm list is shown

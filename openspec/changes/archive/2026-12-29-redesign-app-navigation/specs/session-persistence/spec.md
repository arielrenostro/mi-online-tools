# Spec Delta

## ADDED Requirements

### Requirement: The last Telemetria screen persists
The app SHALL persist, across reloads, which screen the user last had open within Telemetria, so that
the Telemetria destination reopens it.

#### Scenario: Reopening after a reload
- **WHEN** the user reloads after leaving Painéis and then activates Telemetria from another
  destination
- **THEN** Painéis is shown

#### Scenario: Saved screen is unknown
- **WHEN** the stored screen is missing or no longer exists
- **THEN** the Telemetria screen opens

## MODIFIED Requirements

### Requirement: The last open tab of Mapa and Datalog persists
The app SHALL persist, across reloads, the tab the user last had open in the Mapa section and in the
Datalog section, so that entering either section again reopens it (see `navigation-guards`).
A saved tab the app no longer knows SHALL be ignored in favour of the section's default.

#### Scenario: Reopening a section after a reload
- **WHEN** the user reloads after leaving Datalog on the Gráficos tab and then opens Datalog from
  the Telemetria screen
- **THEN** the Gráficos tab is shown

#### Scenario: Saved tab is unknown
- **WHEN** the stored last tab is missing or names a tab that no longer exists
- **THEN** the section's default tab opens and no error is shown

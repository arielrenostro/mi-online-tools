# Spec Delta

## ADDED Requirements

### Requirement: Início is the first screen
Opening the app at the site root SHALL show Início. It SHALL never block: everything on it works
without a map, a log or a connection.

#### Scenario: First visit
- **WHEN** the user opens the app with no route in the URL
- **THEN** Início is shown

### Requirement: Connection status card
Início SHALL show at the top a card with the state of the ECU connection that opens the ECU screen.

#### Scenario: Disconnected
- **WHEN** there is no connection and the user taps the card
- **THEN** the ECU screen opens

### Requirement: Area cards
Below the connection card, Início SHALL show cards for Telemetria, Mapas and Ajustes, in this order.
The Mapas card SHALL name the loaded map or say there is none; the Telemetria card SHALL say how many
logs are active and loaded.

#### Scenario: Data loaded
- **WHEN** a map and two active logs are loaded
- **THEN** the Mapas card shows the map name and the Telemetria card shows two active logs

#### Scenario: Nothing loaded
- **WHEN** there is no map and no log
- **THEN** every card can still be opened

### Requirement: Opening files from Início
Início SHALL let the user import datalog CSVs and, while no map is loaded, a map CSV, by file picker
or drag and drop, without leaving the screen. A loaded map is replaced only from the Arquivo tab.

#### Scenario: Importing a map
- **WHEN** the user imports a map from Início
- **THEN** the app stays on Início and the Mapas card shows the map name

## REMOVED Requirements

### Requirement: Entry cards reflect prerequisite state
**Reason**: The Home screen is replaced by Início, which never gates an area.
**Migration**: See the Início requirements of this capability; reload behavior is defined by navigation-guards.

### Requirement: Card navigation is gated
**Reason**: The Home screen is replaced by Início, which never gates an area.
**Migration**: See the Início requirements of this capability; reload behavior is defined by navigation-guards.

### Requirement: Reload always returns to Home
**Reason**: The Home screen is replaced by Início, which never gates an area.
**Migration**: See the Início requirements of this capability; reload behavior is defined by navigation-guards.

### Requirement: Live entry card
**Reason**: The Home screen is replaced by Início, which never gates an area.
**Migration**: See the Início requirements of this capability; reload behavior is defined by navigation-guards.

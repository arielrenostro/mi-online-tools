# home Specification

## Purpose
Início is the application's first screen: it shows the state of the ECU connection, what is loaded and
shortcuts to the areas, and accepts dropped files. It never gates anything.

## Requirements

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
Início SHALL let the user import datalog CSVs and, while no map is loaded, a map CSV, by dragging and
dropping them on the Telemetria or Mapas card, without leaving the screen. It SHALL NOT show import
buttons: files are picked in the Logs and Arquivo tabs. A loaded map is replaced only from the Arquivo
tab.

#### Scenario: Importing a map
- **WHEN** the user drops a map CSV on the Mapas card with no map loaded
- **THEN** the app stays on Início and the Mapas card shows the map name

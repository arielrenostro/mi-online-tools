# Spec Delta

## MODIFIED Requirements

### Requirement: Master device selection
The app SHALL let the user search for Bluetooth devices, connect to one, disconnect and forget it,
following the states reported by the bridge.

#### Scenario: First use
- **WHEN** the bridge reports `idle`
- **THEN** the user can search and see each device with name, address and signal strength, and
  connect by choosing one

#### Scenario: Connected
- **WHEN** the bridge reports `connected`
- **THEN** the status bar shows the device name and the amount of data received, and the section
  offers the disconnect and forget actions in the "Conexão" section

## ADDED Requirements

### Requirement: Page buttons come last
The live section SHALL group its connection content under "Conexão", after the panel, the signal
list and the engine phase when those are shown, with the connection buttons at the end of the page.
The live status bar SHALL stay at the top.

#### Scenario: Disconnected
- **WHEN** there is no connection to the Master
- **THEN** the page shows "Conexão" with its messages, followed by the buttons

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the order is panel, signals, "Fase" with its button, "Conexão" and then "Desconectar"
  and "Esquecer"

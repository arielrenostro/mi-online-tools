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
  offers the disconnect and forget actions, without a separate connection card

### Requirement: Connecting overlay
The live section SHALL be blocked by a "connecting" overlay while the bridge has not yet answered and
while the bridge reports `connecting` or `reconnecting`, unless live values were already received. The overlay SHALL always offer a way out.

#### Scenario: Entering the section
- **WHEN** the user enters the section and the bridge has not answered
- **THEN** the content is blocked, a connecting indication is shown and "Cancelar" is available

#### Scenario: Bridge reconnecting to the Master
- **WHEN** the bridge reports `reconnecting`
- **THEN** the overlay shows that it is reconnecting, the retry time when given, and "Desconectar"

#### Scenario: Cancelling
- **WHEN** the user cancels
- **THEN** attempts stop, the overlay closes and a "Conectar" action is offered

#### Scenario: Drop with values on screen
- **WHEN** the connection is lost or the bridge reports `reconnecting` after values were received
- **THEN** no overlay covers the section, the values stay visible and "Cancelar" or "Desconectar" is
  offered on the page

## REMOVED Requirements

### Requirement: Connection help always visible
**Reason**: With the bridge connected the card only takes space from the live data.
**Migration**: Replaced by "Connection help while disconnected".

## ADDED Requirements

### Requirement: Connection help while disconnected
While there is no connection to the bridge, the live section SHALL show a help card telling the user
to join the WiFi network "Master Injection WiFi Bridge" and to install the certificate, with a
download link, both inside the connecting overlay and on the section itself.

#### Scenario: No connection
- **WHEN** the user is in the section and the bridge is not connected
- **THEN** the card is shown, titled "Como conectar"

#### Scenario: Bridge connected
- **WHEN** the bridge has answered, whatever the state of the Master
- **THEN** the card is not shown

#### Scenario: Attempt fails
- **WHEN** the socket cannot be opened
- **THEN** the card is titled "Não foi possível conectar" while the app keeps retrying

#### Scenario: Installing the certificate
- **WHEN** the user reads the card
- **THEN** it offers the download link for `http://192.168.4.1/ca.crt`, the address to copy, the
  iPhone steps (including enabling full trust), the Android steps, and a link to
  `https://192.168.4.1/` to verify

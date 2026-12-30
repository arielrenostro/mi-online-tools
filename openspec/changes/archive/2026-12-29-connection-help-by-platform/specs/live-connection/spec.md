# Spec Delta

## MODIFIED Requirements

### Requirement: Connection help while disconnected
While there is no connection to the bridge, the ECU screen SHALL show a help card telling the user
to join the WiFi network "Master Injection WiFi Bridge" and to install the certificate, with a
download link.

#### Scenario: No connection
- **WHEN** the user is on the ECU screen and the bridge is not connected
- **THEN** the card is shown, titled "Como conectar"

#### Scenario: Bridge connected
- **WHEN** the bridge has answered, whatever the state of the Master
- **THEN** the card is not shown

#### Scenario: Attempt fails
- **WHEN** the socket cannot be opened
- **THEN** the card is titled "Não foi possível conectar" while the app keeps retrying

#### Scenario: Installing the certificate
- **WHEN** the user reads the card
- **THEN** it offers, for every platform, the download link for `http://192.168.4.1/ca.crt` and the
  address to copy, asks to close and reopen the browser after installing, and links to
  `https://192.168.4.1/` to verify that "certificado aceito" appears with no warning
- **AND** the platform instructions are grouped as "iPhone e iPad", "Android" and "Computador",
  each collapsed until the user opens it

#### Scenario: iPhone and iPad
- **WHEN** the user opens "iPhone e iPad"
- **THEN** it says to download with Safari and allow the profile, install it from Ajustes, and turn on
  full trust for "mi-wifi-bridge CA", stating that without this last step HTTPS stays untrusted
- **AND** it says how to clear a security exception accepted earlier (site data in Safari)

#### Scenario: Android
- **WHEN** the user opens "Android"
- **THEN** it says to install the downloaded file as a CA certificate from the security settings,
  that some versions require a screen lock, and to use Chrome because Firefox ignores this CA

#### Scenario: Computer
- **WHEN** the user opens "Computador"
- **THEN** it shows separate steps for Windows and Linux, each with its `certutil` command for
  `mi-wifi-bridge-ca.crt` and a way to copy it, to be run in the folder of the downloaded file
- **AND** it says how to import the file in Firefox

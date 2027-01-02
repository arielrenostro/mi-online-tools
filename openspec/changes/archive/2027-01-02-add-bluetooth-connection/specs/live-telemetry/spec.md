# Spec Delta

## MODIFIED Requirements

### Requirement: ECU handshake starts streaming
When the Master becomes connected, through the bridge or by Bluetooth, the app SHALL send `#D50` and, as soon as a reply containing
`#D50` arrives, send `#D01`. Without a reply in 5 seconds it SHALL try again after 2 seconds.

#### Scenario: Master identifies itself
- **WHEN** the reply to `#D50` is `#D50;ME7.4.4`
- **THEN** the app sends `#D01` immediately and keeps `ME7.4.4` as the ECU model

#### Scenario: No reply
- **WHEN** no reply to `#D50` arrives within 5 seconds
- **THEN** the app sends `#D50` again 2 seconds later, without disconnecting

#### Scenario: Connection restored
- **WHEN** the Master becomes connected again after a drop
- **THEN** the handshake is repeated

### Requirement: Stop command on disconnect
When the user disconnects or forgets the Master while connected, the app SHALL send `#D00` before
sending `disconnect` or `forget` to the bridge, or before closing the Bluetooth port.

#### Scenario: Disconnecting
- **WHEN** the user taps "Desconectar" while streaming
- **THEN** the Master receives `#D00`, then the bridge receives `disconnect`, and no further `#D01`
  is sent

#### Scenario: Disconnecting in Serial mode
- **WHEN** the user taps "Desconectar" while streaming by Bluetooth
- **THEN** the Master receives `#D00` before the port is closed

## ADDED Requirements

### Requirement: Automatic recording setting
The Configurações screen SHALL have a "Gravação" section with a "Gravar Datalog automaticamente"
switch, off by default, kept across reloads (see `live-recording`).

#### Scenario: Turning it on
- **WHEN** the user turns it on and reloads the app
- **THEN** it is still on

# Spec Delta

## ADDED Requirements

### Requirement: Streaming pauses during command exchanges
Before exchanging commands with the Master, the app SHALL send `#D00`, wait 150 ms and discard what
was left, and SHALL send `#D01` only after every queued command has finished. While exchanging, the
lack of frames SHALL NOT restart the handshake, and the last values SHALL stay on screen.

#### Scenario: Batch of commands
- **WHEN** 18 commands are queued together
- **THEN** streaming stops once, the commands run one after another and streaming resumes once

#### Scenario: Long exchange
- **WHEN** an exchange takes more than 3 seconds
- **THEN** the app does not identify the ECU again

#### Scenario: Link lost while paused
- **WHEN** the connection is lost during an exchange
- **THEN** every pending command fails and the next connection starts with the handshake

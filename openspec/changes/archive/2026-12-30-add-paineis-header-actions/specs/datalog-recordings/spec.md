# Spec Delta

## MODIFIED Requirements

### Requirement: Gravações screen
The "Gravações" screen SHALL show a "Gravação atual" block with the recording controls and, below it,
the "Datalogs gravados" list. It SHALL NOT require a map, a log or a connection to be opened. It SHALL
be the only place to stop a recording; Painéis also offers starting, pausing and resuming (see
`app-shell`).

#### Scenario: Idle and streaming
- **WHEN** no recording is open and the Master is streaming
- **THEN** "Iniciar" is enabled and the screen says "Nenhuma gravação em andamento"

#### Scenario: Idle without connection
- **WHEN** no recording is open and the Master is not streaming
- **THEN** "Iniciar" is disabled and the screen says a connection is needed or, with automatic
  recording on, that recording will start by itself

#### Scenario: Recording
- **WHEN** a recording is open
- **THEN** the block shows "Pausar" or "Retomar", "Parar", elapsed time and size, with a blinking red
  dot while recording

# Spec Delta

## MODIFIED Requirements

### Requirement: Messages are toasts
The result of an action, success or failure, SHALL be told in a toast and SHALL NOT add a card or
banner to the screen. An exception SHALL be made only when the user authorizes that specific case. An
error toast SHALL stay until it is closed; the others close by themselves.

Messages describing a state that still holds, authorized to stay on screen, are:
- the different-axes notice of the reference and the incompatible correction notices;
- "Conecte na tela ECU" on the Geral tab and the stale-data banner of Painéis;
- the engine phase, datalog recording and ECU connection status;
- input errors and warnings marked on the field itself, on any screen or dialog.

#### Scenario: Writing to the ECU
- **WHEN** the map is written to the ECU RAM
- **THEN** an informative toast says so and the screen gets no card

#### Scenario: Failure
- **WHEN** the ECU does not confirm a line
- **THEN** an error toast names it and stays until closed

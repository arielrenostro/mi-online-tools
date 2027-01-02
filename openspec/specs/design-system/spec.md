# design-system Specification

## Purpose

Defines the visual tokens and base components every screen is built from, shared in identity with the
MI Dashboard Android app.

## Requirements

### Requirement: Dark theme tokens
The app SHALL use a single dark theme with these named colors: base surface `#0B0E11`, elevated
surface `#161B21`, hairline `#242B33`, primary text `#ECEFF1`, secondary text `#9AA5AD`, label text
`#7C868E`, accent `#FFB300`, connected `#00E676`, error `#FF1744` and warning `#FF6D00`.

#### Scenario: Any screen
- **WHEN** the user opens any screen
- **THEN** surfaces, text and interactive elements use these colors

### Requirement: Accent marks interaction only
The accent color SHALL be used only for elements that are interactive, selected or focused, and SHALL
NOT color a telemetry value. Text or icons on an accent fill SHALL be dark.

#### Scenario: Primary button
- **WHEN** a primary button is shown
- **THEN** it is filled with the accent color and its label is dark

### Requirement: Value states are separate from interface colors
Telemetry values SHALL have their own states (normal, caution, alarm, no data), defined independently
of the interface error and warning colors. No state SHALL be told apart by color alone.

#### Scenario: Stale values
- **WHEN** values on screen stop being updated
- **THEN** they are shown in the no-data treatment and the screen says so in text or with an icon

### Requirement: Named scales
Spacing SHALL use 4, 8, 12, 16 and 24 px, corner radius 6, 8 and 16 px, and there SHALL be two
densities: glance (48 px numbers, 56 px touch targets) for reading inside the vehicle and dense (18 px
numbers, 40 px touch targets) for editing and configuration.

#### Scenario: Reading in the vehicle
- **WHEN** the user is on Painéis
- **THEN** values and controls follow the glance density

### Requirement: Base components
The app's structure and the screens it introduces SHALL be built from one set of components:
navigation bar and rail, title bar, navigation card, buttons (primary, secondary, text), list row,
section header, status chip, value cell, dialog, text field, select, switch and empty state.

#### Scenario: Same control on two screens
- **WHEN** two new screens show the same kind of control
- **THEN** it looks and behaves the same on both

### Requirement: Keyboard focus is visible
Every interactive component SHALL show a visible focus indication when reached by keyboard.

#### Scenario: Tabbing through the navigation
- **WHEN** the user moves through the destinations with the keyboard
- **THEN** the focused one is visibly marked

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

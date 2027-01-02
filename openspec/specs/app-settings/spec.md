# app-settings Specification

## Purpose
Defines the Configurações screen: a top-level destination, opened from the "Ajustes" destination, that holds the user-editable constants the app needs to compute derived signals. It does
not depend on any map or log being loaded.

## Requirements

### Requirement: Constants live on the Configurações screen
The Configurações screen SHALL hold the "Constantes" section defined by `datalog-constants`
(displacement, air-fuel ratio, BSFC and VE calibration, the calibration factor and the
restore-defaults control), and SHALL say which signals depend on them (VE Lambda Corrigido, Potência
and Torque) and that they do not affect the correction factor of the map.

#### Scenario: Seeing what depends on the constants
- **WHEN** the user reads the Constantes section
- **THEN** it lists the signals computed from these values and states that the VE correction is not
  affected by them

#### Scenario: Editing takes effect everywhere
- **WHEN** the user edits a constant and goes to the Dashboard, Gráficos, Dados or Dinamômetro tab
- **THEN** the signals that depend on it already reflect the new value

### Requirement: Weighting confidence constant section
The Configurações screen SHALL have its own section for the confidence constant **k** of the
Ponderado correction, separate from the Constantes section, with a field labeled "k — constante de
confiança" (default 100), a control to restore the default, and a text explaining that the weighted
factor of each cell is `1 + (direct − 1) × n ÷ (n + k)`, where `n` is the cell's effective sample
count. The field SHALL accept any number greater than or equal to zero. Edits SHALL take effect
immediately, with no separate apply step.

#### Scenario: Opening with no prior configuration
- **WHEN** the user opens the Configurações screen for the first time
- **THEN** the weighting section shows k = 100

#### Scenario: Changing k updates the Ponderado heatmap
- **WHEN** the user sets k to 50 and opens the "Mapa VE" item with a run selected
- **THEN** the "Ponderado" heatmap shows the corrections computed with `n ÷ (n + 50)`, and a cell
  whose effective sample count is 50 shows half of its direct correction

#### Scenario: Changing k changes what "Apply corrections" writes
- **WHEN** the user changes k and applies the Weighted corrections to the map
- **THEN** the cells are multiplied by the weighted factors computed with the new k, exactly as the
  Ponderado heatmap displays

#### Scenario: k never alters stored runs
- **WHEN** the user changes k
- **THEN** no correction run in the history changes; only the derived Weighted values do

#### Scenario: k equal to zero
- **WHEN** the user sets k to 0
- **THEN** the Weighted heatmap equals the Direct heatmap for every cell with data

#### Scenario: Invalid value
- **WHEN** the user clears the field or types a negative or non-numeric value
- **THEN** the field is flagged as invalid and the last valid k keeps being used

#### Scenario: Restoring the default
- **WHEN** the user activates the restore-default control of this section
- **THEN** k returns to 100

### Requirement: Signal ranges section
The Configurações screen SHALL have its own section, "Faixa dos sinais", separate from the Constantes
and Ponderado sections, listing every displayable signal — those read from the CSV, those derived at
import and those computed from the constants (VE Lambda Corrigido, Potência, Torque) — in the same
grouped display order used by the Dashboard and the Gráficos signal sidebar. Each signal SHALL have a
"mínimo" field and a "máximo" field, labeled with the signal's name and unit, initially holding the
signal's default range. The section SHALL be available without a map or any log, and edits SHALL take
effect immediately, with no separate apply step. The section SHALL say that the range only frames the
chart axes and the live widgets and does not change data, filters or the correction.

#### Scenario: Opening with no prior configuration
- **WHEN** the user opens the Configurações screen for the first time
- **THEN** the Faixa dos sinais section lists every signal, including VE Lambda Corrigido, Potência
  and Torque, each with its default minimum and maximum (for example RPM 0 and 7000, Lambda 1 0.7
  and 1.3)

#### Scenario: Section available without logs or a map
- **WHEN** no log and no map have been imported
- **THEN** the section is still visible and editable, listing every signal

#### Scenario: Editing a range
- **WHEN** the user changes the minimum or the maximum of a signal to a valid value
- **THEN** the new range takes effect immediately in the charts that show that signal, without
  reimporting any log

#### Scenario: Range does not alter data
- **WHEN** the user changes the range of any signal
- **THEN** the values in the Dashboard, Dados and Dinamômetro, the applied filter and every
  correction run in the history stay unchanged

### Requirement: Signal range validation
A signal's minimum and maximum SHALL each be a finite number (negative and zero allowed), and the
minimum SHALL be strictly less than the maximum. An empty, non-numeric or inconsistent entry (minimum
greater than or equal to maximum) SHALL be flagged as invalid on that signal and SHALL NOT replace the
last valid range in effect for it.

#### Scenario: Entering an invalid value
- **WHEN** the user clears a field or types text in a signal's minimum or maximum
- **THEN** the field is visibly flagged as invalid and the charts keep using the last valid range of
  that signal

#### Scenario: Minimum not below maximum
- **WHEN** the user sets a signal's minimum to a value greater than or equal to its maximum
- **THEN** that signal is flagged as invalid with a message saying the minimum must be less than the
  maximum, and the last valid range keeps being used

#### Scenario: Negative or zero bounds
- **WHEN** the user sets the minimum of Lambda Corr to -50
- **THEN** the value is accepted as valid

#### Scenario: Correcting an invalid value
- **WHEN** the user then enters values that form a valid range
- **THEN** the flag disappears and the new range takes effect

### Requirement: Restoring signal ranges
The Faixa dos sinais section SHALL offer a control to restore a single signal to its default range and
a control to restore all signals to their default ranges. A signal whose range equals its default
SHALL have its single-signal restore control unavailable.

#### Scenario: Restoring one signal
- **WHEN** the user changes the range of MAP and activates the restore control of that row
- **THEN** MAP returns to its default range and the other signals keep their edited ranges

#### Scenario: Restoring all signals
- **WHEN** the user activates the restore-all control
- **THEN** every signal returns to its default range and any invalid text being edited is discarded

#### Scenario: Signal already at its default
- **WHEN** a signal's range equals its default
- **THEN** its restore control is unavailable

### Requirement: Configurações destination
The "Ajustes" destination SHALL open the screen titled "Configurações", at its own route in the URL
fragment, and SHALL NOT require a map or any log.

#### Scenario: Opening from the navigation
- **WHEN** the user activates "Ajustes"
- **THEN** the Configurações screen is shown and "Ajustes" is marked as the current destination

#### Scenario: No prerequisites
- **WHEN** no map and no log have been imported
- **THEN** the Configurações screen is reachable and fully usable

#### Scenario: Opening the route directly
- **WHEN** the user opens the Configurações URL directly or reloads while on it
- **THEN** the screen renders after the session is restored, subject to no guard

### Requirement: Graph window setting
Configurações SHALL offer the time window of the live graphs, in seconds, 30 by default, limited to
10–120; a value outside the limits SHALL be brought to the nearest one.

#### Scenario: Out of range
- **WHEN** the user enters 500
- **THEN** the window becomes 120

### Requirement: Showcase entry
Configurações SHALL have an item that opens the widget showcase (see `live-dashboard`).

#### Scenario: Opening
- **WHEN** the user taps the item
- **THEN** the showcase opens, with a control back to Configurações

### Requirement: Automatic recording setting
The Configurações screen SHALL have a "Datalog" section with a "Gravar Datalog automaticamente"
switch, off by default, kept across reloads (see `live-recording`).

#### Scenario: Turning it on
- **WHEN** the user turns it on and reloads the app
- **THEN** it is still on

### Requirement: Build date and time
Every build SHALL record its version (`X.Y.Z`, from `frontend/package.json`) and when it was
compiled, and the Configurações screen SHALL show both as the last element of the screen
("Versão X.Y.Z · Compilado em dd/mm/aaaa, hh:mm:ss", in the device's time zone).

#### Scenario: Checking which version is running
- **WHEN** the user scrolls to the end of the Configurações screen
- **THEN** the version and the date and time of the running build are shown

### Requirement: Alarm silence time
Configurações SHALL offer how long a silenced alarm stays silent, in seconds, 30 by default, limited
to 5 to 600.

#### Scenario: Out of range
- **WHEN** the user types 1000 and leaves the field
- **THEN** 600 is kept and shown

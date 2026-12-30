## ADDED Requirements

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

## MODIFIED Requirements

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


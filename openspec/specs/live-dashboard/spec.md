# live-dashboard Specification

## Purpose

Shows the live signals of the Master as configurable grids of instruments (value, gauge, bar, graph
and indicator), with the behaviour of the MI Dashboard Android app.

## Requirements

### Requirement: Viewport-fitted grid
Painéis SHALL show the active dashboard as a grid of `columns` by `rows` equal cells filling the
visible area, without scrolling inside the grid. Each widget SHALL cover the rectangle of its `col`,
`row`, `colSpan` and `rowSpan`, clipped to the grid.

#### Scenario: Rotating the phone
- **WHEN** the phone is turned
- **THEN** the dashboards of the new orientation are shown and the grid fills the visible area

#### Scenario: Widget spans cells
- **WHEN** a widget declares `colSpan` or `rowSpan` greater than 1
- **THEN** it is drawn as one region covering that block of cells

### Requirement: Default dashboards
Each orientation SHALL start with five dashboards, in this order: "Rua", "Monitor", "Acerto",
"Turbo" and "Saúde". Every one SHALL fill its grid: 2×6 in portrait and 4×3 in landscape. In
portrait they hold, read row by row (width × height in cells):

- "Rua": bar of RPM (2×1); gauges of MAP and Boost; values of CLT and IAT; gauges of Lambda 1 and
  Lambda Target; values of Lambda Corr and Inj. Utiliz.; gauge of Pressão Óleo and value of Batt Volt.
- "Monitor": value of RPM and gauge of CLT; gauges of Pressão Óleo and IAT; graph of Boost, Boost
  Target and MAP (2×2); graph of Lambda 1, Lambda Target and Lambda Corr (2×2).
- "Acerto": values of Lambda 1, Lambda Target, Delta Lambda 1 Target and Lambda Corr; indicator of
  Lambda Loop and value of VE; graph of Lambda 1 and Lambda Target (2×2); graph of RPM and MAP (2×1).
- "Turbo": gauge of Boost (1×2) beside values of Boost Target and Delta Boost Target; values of RPM,
  Pedal, Ign. Adv. and Knock; graph of Boost and Boost Target (2×2).
- "Saúde": bars of CLT, IAT and Pressão Óleo and value of Batt Volt.; bar of Inj. Utiliz. and values
  of Inj. Efetivo, Knock and Lambda 1; graphs of RPM with Pressão Óleo and of CLT with IAT (2×1 each).

In landscape each SHALL hold the same widgets. "Acerto" keeps the graph of RPM and MAP (2×1) on the
second row and the lambda graph (4×1) on the third. "Turbo" places the gauge of Boost (1×2) with
Boost Target, RPM and Ign. Adv. on the first row, Delta Boost Target, Pedal and Knock on the second
and its graph (4×1) on the third.

Value, gauge and bar widgets SHALL carry these limits: CLT high 105, IAT high 60, Pressão Óleo low 1,
Batt Volt. low 12 and high 15, Inj. Utiliz. high 85. Graphs SHALL carry none.

#### Scenario: First visit
- **WHEN** the user opens Painéis for the first time in portrait
- **THEN** "Rua" is shown

#### Scenario: Grids and widgets
- **WHEN** the default dashboards are shown
- **THEN** their grids are 2×6 in portrait and 4×3 in landscape, no cell is empty and every widget
  has peak markers on

#### Scenario: Low oil pressure
- **WHEN** Pressão Óleo is 1.0 bar or less on a default dashboard
- **THEN** its gauge or bar uses the alarm appearance

### Requirement: Moving between dashboards
A horizontal swipe SHALL move to the adjacent dashboard of the current orientation, without wrapping
around. A position indicator SHALL show one marker per dashboard with the active one distinguished,
and tapping a marker SHALL open it.

#### Scenario: Swipe past the last
- **WHEN** the user swipes beyond the last dashboard
- **THEN** the last dashboard stays

#### Scenario: Dashboard without widgets
- **WHEN** a dashboard has no widgets
- **THEN** "sem widgets" is shown in place of the grid

### Requirement: Display range
A widget SHALL frame a signal with, in this order of precedence: its own option, the range of
"Faixa dos sinais", the signal's default. The drawing SHALL stop at the ends of the range while the
number shows the real value.

#### Scenario: Value beyond the range
- **WHEN** a value exceeds the maximum
- **THEN** the gauge or bar stays at its end and the number shows the value received

### Requirement: Value, gauge and bar widgets
Each SHALL show the signal's name and unit and its current value. The gauge SHALL draw a 270° arc
with the value at its centre; the bar SHALL draw a rounded track with a line at the current
position, linear from end to end. With peak markers on, gauge and bar SHALL mark the lowest and
highest value since reading started, and the value widget SHALL print them.

#### Scenario: Extremes restart
- **WHEN** the data stops and later resumes
- **THEN** minimum and maximum reflect only the values received since it resumed

### Requirement: Indicator widget
The indicator SHALL show the text of the signal's state when the signal has one, and otherwise the
formatted number.

#### Scenario: Signal with states
- **WHEN** Lambda Loop is 1
- **THEN** the indicator shows "CL"

### Requirement: Limits and alarm
Gauge and bar SHALL draw a low zone and a high zone independently, each only when that limit exists.
Value, gauge and bar SHALL use the alarm appearance while the value is at or beyond a limit or the
signal is flagged by an alarm. Indicator and graph SHALL use it only when the signal is flagged.
A signal is flagged while a triggered, non-silenced alarm has a condition on it. A limit of the
widget's own SHALL take precedence; without it, an enabled alarm with exactly one condition provides
the high limit (`>`, `>=`) or the low limit (`<`, `<=`) of its signal, the most restrictive one when
there are several, regardless of its duration or silencing.

#### Scenario: Only a high limit
- **WHEN** a widget has only a high limit
- **THEN** only the high zone is drawn and the value at or above it is shown in alarm

#### Scenario: Limit from an alarm
- **WHEN** an enabled alarm is CLT > 100 and a CLT gauge has no high limit of its own
- **THEN** the gauge draws the high zone from 100

#### Scenario: Combined alarm
- **WHEN** an alarm of two conditions triggers
- **THEN** both signals are flagged, and no zone comes from it

### Requirement: Graph widget
The graph SHALL plot its signals on a real-time axis ending at the present, which keeps advancing
while reading even without new samples. A gap longer than 3 times the median interval SHALL break
the line. It SHALL draw five evenly spaced reference lines with one column of five values per
signal, and a readout per signal with colour, name, unit and current value, plus maximum and minimum
of the visible window with peak markers on. No two signals of a graph SHALL share a colour. The
window SHALL be the one set in Configurações.

#### Scenario: Opening with history
- **WHEN** a graph is shown after data has been arriving for some time
- **THEN** it already shows that history, up to the window

#### Scenario: Back from the background
- **WHEN** the app returns after longer than the window
- **THEN** no line connects the samples from before and after

### Requirement: No data
While the Master is not connected or is not streaming, every widget SHALL show "--", and minimum,
maximum and graph history SHALL be cleared. A signal not received since reading started SHALL show
"--" only in its widgets. A text notice SHALL stay visible, with a way to open the ECU screen.

#### Scenario: Never connected
- **WHEN** the user opens Painéis with no connection
- **THEN** the dashboards are shown with "--" and the notice opens the ECU screen

#### Scenario: Link drops
- **WHEN** the connection is lost
- **THEN** the widgets show "--" and the signal list keeps its last values

### Requirement: Signal list below the grid
While there is a connection to the Master, or values already received, the signal list SHALL follow
the grid, reachable by scrolling, and SHALL NOT be shown in full screen.

#### Scenario: Full screen
- **WHEN** the user activates full screen
- **THEN** only the dashboards are shown

### Requirement: Drawing only what is visible
Widgets SHALL be drawn only while on screen and the app is in the foreground. Graph history SHALL be
kept regardless of which screen is open.

#### Scenario: Another section
- **WHEN** data arrives while the user is in Mapas
- **THEN** no widget is drawn and the history keeps growing

### Requirement: Showcase screen
The app SHALL have a screen, reached from Configurações and requiring no map, log or connection,
that shows every widget type at 1×1, 2×1, 1×2, 2×2 and 4×2 cells of a 4-column grid, fed by its own
demonstration data, with examples of normal, low alarm, high alarm, no data and peak markers; graphs
with one signal, several and a gap; indicators with a state text and a number. It SHALL NOT alter
the live values.

#### Scenario: Opening offline
- **WHEN** the user opens the showcase without a connection
- **THEN** the widgets move with demonstration values

### Requirement: Default dashboards are ordinary dashboards
The user SHALL be able to change and delete the default dashboards (see `live-dashboard-editing`).
After the first change to any dashboard, deleted defaults SHALL NOT come back unless the
user restores them.

#### Scenario: Deleted default
- **WHEN** the user deletes "Saúde" and reloads the app
- **THEN** "Saúde" is not shown again

### Requirement: Orientation without dashboards
When the current orientation has no dashboard, Painéis SHALL say so and offer "Criar painel".

#### Scenario: All portrait dashboards deleted
- **WHEN** Painéis is opened in portrait
- **THEN** "Criar painel" is offered and the default dashboards are not shown

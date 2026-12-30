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
Each orientation SHALL start with three dashboards, in this order: "Valores" (RPM, MAP, Boost,
Lambda 1, Lambda Target, Lambda Corr, Ign. Adv., CLT, IAT, Batt Volt., Pressão Óleo and Pedal as
values), "Instrumentos" (gauges of RPM and Boost, bars of Lambda 1 and CLT, indicator of Lambda Loop
and value of Batt Volt.) and "Gráficos" (RPM with MAP, Lambda 1 with Lambda Target, and Ign. Adv.).

#### Scenario: First visit
- **WHEN** the user opens Painéis for the first time in portrait
- **THEN** "Valores" is shown

#### Scenario: Grids and widgets
- **WHEN** the default dashboards are shown
- **THEN** their grids are, in portrait and landscape, 2×6 and 4×3, 2×3 and 3×2, and 1×3 and 3×1,
  and every widget is 1×1 with peak markers on and no limit of its own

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

#### Scenario: Only a high limit
- **WHEN** a widget has only a high limit
- **THEN** only the high zone is drawn and the value at or above it is shown in alarm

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
After the first change to any dashboard, deleted defaults SHALL NOT come back.

#### Scenario: Deleted default
- **WHEN** the user deletes "Gráficos" and reloads the app
- **THEN** "Gráficos" is not shown again

### Requirement: Orientation without dashboards
When the current orientation has no dashboard, Painéis SHALL say so and offer "Criar painel".

#### Scenario: All portrait dashboards deleted
- **WHEN** Painéis is opened in portrait
- **THEN** "Criar painel" is offered and the default dashboards are not shown

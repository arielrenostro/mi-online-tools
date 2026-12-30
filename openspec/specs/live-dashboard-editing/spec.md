# live-dashboard-editing Specification

## Purpose

Lets the user create, order and delete dashboards and change what is on each one, with the behaviour
of the MI Dashboard Android app.

## Requirements

### Requirement: Dashboard list
"Editar painéis" SHALL list every dashboard in two groups, portrait and landscape, each in swipe
order with the active one marked, without requiring a connection. A group with no dashboards SHALL
still offer to create one. Each dashboard SHALL offer, as separate single-tap controls, rename, move
earlier, move later, delete and edit.

#### Scenario: Reordering
- **WHEN** the user moves a portrait dashboard earlier
- **THEN** swiping in portrait follows the new order and landscape is unchanged

#### Scenario: Rename
- **WHEN** the user renames a dashboard with a non-blank name
- **THEN** only its name changes

### Requirement: Creating a dashboard
Creating SHALL append an empty dashboard to the end of the chosen orientation, 2×3 in portrait and
3×2 in landscape, make it active and open its editor. A blank name SHALL become "Painel N", with N
the smallest number not in use.

#### Scenario: Blank name
- **WHEN** the user creates a dashboard without typing a name and "Painel 1" exists
- **THEN** it is named "Painel 2"

### Requirement: Deleting a dashboard
Deleting SHALL ask for confirmation. Deleting the active dashboard SHALL make the next one of the
same orientation active, or the previous one when it was the last.

#### Scenario: Delete from the editor
- **WHEN** the user confirms the deletion inside the editor
- **THEN** the dashboard is removed and the list is shown

### Requirement: Restoring a default dashboard
Each group of the list SHALL offer "Restaurar padrão", which offers the default dashboards of that
orientation. When a dashboard created from the chosen default still exists unchanged, the app SHALL
say so and write nothing. When it exists with changes, the app SHALL ask for confirmation and put the original name, grid and widgets back in the same position. Otherwise the
default SHALL be appended to the end of the group. Restoring SHALL NOT change the other dashboards.

#### Scenario: Changed default
- **WHEN** the user edits "Rua", restores it and confirms
- **THEN** "Rua" is the original again, where it was

#### Scenario: Unchanged default
- **WHEN** the user restores a default that was never changed
- **THEN** no confirmation is asked and nothing is written

#### Scenario: Deleted default
- **WHEN** the user deletes "Turbo" and restores it
- **THEN** "Turbo" is the last dashboard of that orientation

### Requirement: Working copy
The editor SHALL change only a working copy until "Salvar". Leaving with unsaved changes, including
by the system back action, SHALL ask for confirmation, and reloading SHALL show the browser warning.
The name and the grid, save and delete controls SHALL share the bar of the back control. When the
save cannot be written, the editor SHALL stay open and say so.

#### Scenario: Discard
- **WHEN** the user changes a dashboard and confirms leaving without saving
- **THEN** the stored dashboard is unchanged

### Requirement: Preview
The editor SHALL draw the dashboard with the proportions of its orientation, whatever the device
orientation, fed by demonstration data covering every offered signal. Rotating the device SHALL keep
the working copy.

#### Scenario: Landscape dashboard on an upright phone
- **WHEN** a landscape dashboard is edited with the phone upright
- **THEN** a wide preview is shown

### Requirement: Adding a widget
Tapping an empty cell SHALL ask for type, size, signals and options, in that order, and add the
widget only after the last step. Going back at any step, including by the system back action, SHALL
discard the whole widget. The new widget SHALL start 1×1 at the tapped cell with peak markers on.

#### Scenario: Back at the signal step
- **WHEN** the user goes back while choosing the signal
- **THEN** the cell stays empty and the editor stays open

### Requirement: Widget actions and size
Tapping a widget SHALL offer to change its size, edit it or remove it, removal asking for
confirmation. Size SHALL be changed by buttons that move column, row, width and height by one,
disabled when the result would overlap another widget or leave the grid.

#### Scenario: Neighbour in the way
- **WHEN** the cell to the right is occupied
- **THEN** the button that widens the widget is disabled

### Requirement: Grid size
The grid SHALL have 1 to 8 columns and 1 to 12 rows. Reducing SHALL be refused while a widget would
fall outside, and those widgets SHALL be highlighted.

#### Scenario: Blocked reduction
- **WHEN** a widget occupies the last row and the user removes a row
- **THEN** the grid is unchanged and that widget is highlighted

### Requirement: Widget types and signals
The types SHALL be value, gauge, bar, graph and indicator. Every signal of the app SHALL be offered,
in the common display order; a signal the Master does not deliver shows "--". A graph SHALL have 1 to
7 signals and the other types exactly one. Changing between the four single-signal types SHALL keep
signal and options; changing to or from graph SHALL clear the options and keep the signals that fit.

#### Scenario: Gauge to graph
- **WHEN** an RPM gauge with limits becomes a graph
- **THEN** it plots RPM with no options of its own except peak markers

### Requirement: Widget options
Value, gauge and bar SHALL offer minimum, maximum, low limit, high limit, decimals (0 to 3) and peak
markers; the indicator decimals; the graph peak markers and, per signal, minimum, maximum, decimals
and colour.

#### Scenario: Indicator options
- **WHEN** an indicator is edited
- **THEN** only decimals is offered

### Requirement: Option fields
Every field SHALL have a visible label. Fields SHALL start empty, showing the effective
default as a hint, and accept a comma or a point as decimal separator. Choosing another signal SHALL
clear minimum, maximum, limits and decimals. A minimum not below the effective maximum SHALL be
refused.

#### Scenario: Unset range follows the settings
- **WHEN** a widget has no minimum or maximum and "Faixa dos sinais" changes
- **THEN** the widget uses the new range

### Requirement: Inherited limit hint
An empty low or high limit field SHALL hint the value inherited from the alarms ("do alarme: 100"),
or "sem limite" when there is none.

#### Scenario: Alarm on the signal
- **WHEN** an alarm is CLT > 100 and a CLT widget is edited
- **THEN** the empty high limit field reads "do alarme: 100"

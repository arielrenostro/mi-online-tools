# session-persistence Specification

## Purpose
Guarantees the user never loses imported files or edits by closing the browser, reloading, or
restarting the computer, and defines what is kept, in what order it comes back, and what gets
invalidated when.

## Requirements

### Requirement: Work survives reload without re-importing
Closing the browser, reloading the page, or restarting the computer SHALL NOT lose the imported
map, imported logs, or any manual edits made to them.

#### Scenario: Reload after editing
- **WHEN** the user has imported a map and logs, made manual edits, and reloads the browser
- **THEN** the map, the logs, and the edits are restored automatically without re-importing any
  file

### Requirement: What persists across a session
The app SHALL persist, across reloads: the file and ECU references, the edited map and the chosen reference source, imported logs
(content, active/inactive state, and order), the history of correction runs (see `correction-runs`:
samples, breakpoints, name, creation instant and recipe) and which run is selected, the applied
Datalog filter and its "Mostrar pontos filtrados" setting (see `datalog-filter`), the timeline's
cursor/selection/sparkline choice, the Configurações screen's values (displacement, air-fuel ratio,
BSFC, VE calibration, and the Ponderado confidence constant k), the Dinamômetro tab's settings (filters, Roda/Motor choice, loss percentage,
Bruto/Suavizado choice), the XY tab's choices (the X signal, the ordered list of Y signals and the
"Linha média", "Linha máxima" and "Linha mínima" checkboxes, see `datalog-xy`), and UI layout preferences (collapsed panels, active analysis view, chart
layout including each panel's height and the width split between side-by-side panels, signal sidebar
state, table column visibility).

#### Scenario: Restoring UI preferences
- **WHEN** the user reloads after collapsing the original-map panel and customizing the chart
  layout
- **THEN** those UI preferences are restored exactly as left

#### Scenario: Restoring panel sizes
- **WHEN** the user reloads after changing panels' heights and widths with the size buttons
- **THEN** every panel comes back with the same height and the same share of the row width

#### Scenario: Restoring a layout saved by the drag-resize version
- **WHEN** the user reloads with a chart layout saved while panel sizes were set by dragging (an
  overall height and split ratios)
- **THEN** the layout is restored with every panel at a height equivalent to what it had before,
  side-by-side panels keep their width split, and nothing is lost or shows an error

#### Scenario: Restoring the last tuning result
- **WHEN** the user reloads after generating correction runs and selecting one of them
- **THEN** the whole history, each run's name, samples and recipe, and the selected run are
  available again without regenerating, and the selected run shows the same factors against the
  loaded map

#### Scenario: Restoring the applied filter
- **WHEN** the user reloads after applying a filter and changing "Mostrar pontos filtrados"
- **THEN** the same filter is applied and the same setting is in effect

#### Scenario: Restoring constants and dyno settings
- **WHEN** the user reloads after changing the constants and the Dinamômetro tab's settings
- **THEN** the Configurações screen and the Dinamômetro tab show the same values as before the
  reload, and the derived signals are computed with them

#### Scenario: Restoring the XY signal choice
- **WHEN** the user reloads after choosing the X signal and several Y signals on the XY tab
- **THEN** the XY tab shows the same X signal and the same Y signals in the same order

#### Scenario: Restoring the confidence constant
- **WHEN** the user reloads after changing k on the Configurações screen
- **THEN** the same k is in effect, and the Ponderado heatmap uses it

#### Scenario: Saved values are invalid or missing
- **WHEN** the stored constants, confidence constant, dyno settings or XY signal choice are absent or
  unreadable
- **THEN** the defaults are used instead and no error is shown

### Requirement: Restore feedback and non-blocking startup
The app SHALL render immediately on load and confirm to the user when a prior session was restored,
without blocking the initial render on the restore process.

#### Scenario: Successful restore with prior data
- **WHEN** the app starts and finds a previously imported map or logs
- **THEN** the app renders immediately and, once restore completes, shows a brief confirmation that
  the session was restored

#### Scenario: No prior session
- **WHEN** the app starts with nothing previously imported
- **THEN** no restore confirmation is shown

### Requirement: Graceful fallback when persistent storage is unavailable
When the browser's persistent storage is unavailable (e.g., private browsing mode), the app SHALL
continue to function for the current session using in-memory state, and SHALL warn the user that a
reload will lose their work.

#### Scenario: Persistent storage unavailable
- **WHEN** the browser's persistent storage cannot be used
- **THEN** the app continues to work normally within the current session, and the user is warned
  that reloading will lose unsaved data

### Requirement: Logs saved by an older CSV reader are rebuilt on restore
When a log restored from a previous session was built by an older version of the app's CSV reader
(for example one that did not read Marcha, or the injection, battery and pressure signals, or that
did not derive the target deltas still named the boost target "Turbo Target", or ignored the file's `Timestamp` column), the app
SHALL rebuild that log's data from its stored CSV during restore, without the user reimporting it,
keeping the log's active/inactive state, order and position in the timeline. A log whose CSV simply
does not contain a signal SHALL NOT be rebuilt again on every restore.

#### Scenario: Restoring a log saved before Marcha existed
- **WHEN** the user reloads with a log saved by a version that did not read Marcha
- **THEN** after restore the log has the Marcha signal, and its enabled state and order are unchanged

#### Scenario: Restoring a log saved before the injection signals existed
- **WHEN** the user reloads with a log saved by a version that did not read Inj. Pulse, Inj. DT,
  ACP, dACC, Batt Volt. or Pressão Óleo, and its CSV has those columns
- **THEN** after restore the log has those signals and Inj. Efetivo, and its enabled state and
  order are unchanged

#### Scenario: Restoring a log saved before the target deltas existed
- **WHEN** the user reloads with a log saved by a version that had a "Turbo Target" signal and no
  Delta Lambda 1 Target or Delta Boost Target
- **THEN** after restore the log has "Boost Target", Delta Lambda 1 Target and Delta Boost Target
  and no "Turbo Target", and its enabled state and order are unchanged

#### Scenario: Restoring a log saved with synthesized times
- **WHEN** the user reloads with a log saved by a version that spaced every row by 100 ms, and its
  CSV has a `Timestamp` column
- **THEN** after restore the row times and log duration follow the file's timestamps, and its
  enabled state and order are unchanged

#### Scenario: Restoring a log saved before Load and Knock existed
- **WHEN** the user reloads with a log saved by a version that did not read Load and Knock, and its
  CSV has those columns
- **THEN** after restore the log has both signals, and its enabled state and order are unchanged

#### Scenario: Restoring an up-to-date log
- **WHEN** a restored log was built by the current version of the CSV reader
- **THEN** it is used as stored, without being rebuilt, even if its CSV has no Marcha column

#### Scenario: Rebuild fails
- **WHEN** the stored CSV of an outdated log cannot be read or parsed
- **THEN** the log is restored as stored and the restore does not fail

### Requirement: The former single snapshot becomes a run
A correction snapshot saved by a version of the app that kept only one ("last") snapshot SHALL be
converted, on the first restore, into the first correction run of the history, named after its
generation date and time, with the logs, time range and filter settings it recorded, and SHALL be
selected. Such a snapshot holds no samples, so the resulting run is one without samples (see
`correction-runs`): listed with its recipe, but not usable until generated again. The former saved
correction filter SHALL be converted to the unified filter (see `datalog-filter`). Nothing is lost and
no error is shown.

#### Scenario: Upgrading with an existing snapshot
- **WHEN** the app starts after the update with a snapshot saved by the previous version
- **THEN** the history holds one run built from it, it is selected, and it is shown as a run without
  samples that must be generated again

#### Scenario: Upgrading without a snapshot
- **WHEN** the app starts after the update with no saved snapshot
- **THEN** the history is empty and the "Mapa VE" item shows the explanatory message of the correction
  section

### Requirement: Correction runs are never invalidated
Correction runs are fixed results and SHALL NOT be invalidated, flagged or discarded by changes to
the active log set, the filter, the time selection, the constants or the map's cells. Replacing or
clearing the map SHALL NOT delete any run; a run whose breakpoints differ from the loaded map's is
shown as incompatible (see `correction-runs`). Only deleting a run, or exceeding the history limit,
removes one.

#### Scenario: Replacing the map
- **WHEN** the user imports a new map to replace the current one
- **THEN** every correction run stays in the history, the edit stays as it was, and runs
  with different breakpoints are shown as incompatible

#### Scenario: Removing or deactivating an active log
- **WHEN** the user removes or deactivates a log that was used by a run
- **THEN** the run is unchanged and not flagged

#### Scenario: Reordering logs does not invalidate anything
- **WHEN** the user reorders active logs
- **THEN** no correction run changes

#### Scenario: Changing the filter or the time selection
- **WHEN** the user applies a different filter or changes the time selection after runs exist
- **THEN** no run changes and none is flagged

#### Scenario: Editing the map does not invalidate anything
- **WHEN** the user edits the editable map's cells
- **THEN** no run changes; the displayed factors of the selected run are recomputed from the new
  cells

### Requirement: Restored run without samples
A correction run restored from a session saved before runs stored samples SHALL remain in the history
with its name, creation time and recipe and SHALL NOT be discarded or converted, but SHALL be shown as
unusable until generated again (see `correction-runs`). The Média / Mediana / Moda choice SHALL keep
its value and SHALL NOT be changed because such a run is selected.

#### Scenario: Restoring an older run
- **WHEN** the user reloads and a restored run has no samples
- **THEN** the run is in the history with its recipe, shown as generated with a previous method, with
  no factors, and is not discarded

#### Scenario: Statistic choice unaffected
- **WHEN** Moda was the selected statistic and a run without samples is selected
- **THEN** the Moda choice is kept and applies again as soon as a run with samples is selected

#### Scenario: Generating a new run after restoring
- **WHEN** the user generates a run in a session that restored only runs without samples
- **THEN** the new run has samples, is selected and displays factors normally

### Requirement: The last open tab of Mapa and Datalog persists
The app SHALL persist, across reloads, the tab the user last had open in the Mapa section and in the
Datalog section, so that entering either section again reopens it (see `navigation-guards`).
A saved tab the app no longer knows SHALL be ignored in favour of the section's default.

#### Scenario: Reopening a section after a reload
- **WHEN** the user reloads after leaving Datalog on the Gráficos tab and then opens Datalog from
  the Telemetria screen
- **THEN** the Gráficos tab is shown

#### Scenario: Saved tab is unknown
- **WHEN** the stored last tab is missing or names a tab that no longer exists
- **THEN** the section's default tab opens and no error is shown

### Requirement: Signal ranges persist across reloads
The ranges the user edited in the Faixa dos sinais section of the Configurações screen (see
`app-settings`) SHALL be restored after a reload, before any chart that uses them is drawn. Only
ranges that differ from the default need to be kept; a signal with no saved range, or whose saved
range is unreadable or invalid (not finite numbers, or minimum not below maximum), SHALL use its
default range, signal by signal and without showing an error. Restoring signal ranges SHALL NOT
invalidate or alter any correction run.

#### Scenario: Restoring edited ranges
- **WHEN** the user reloads after changing the range of MAP and Lambda 1 on the Configurações screen
- **THEN** the Configurações screen shows the same ranges and the Gráficos and XY charts use them

#### Scenario: Saved range invalid or missing
- **WHEN** the stored ranges are absent, unreadable, or hold an invalid range for one signal
- **THEN** that signal (or all, if nothing is readable) uses its default range, the other valid saved
  ranges are kept, and no error is shown

#### Scenario: Unknown signal in the stored ranges
- **WHEN** the stored ranges mention a signal that does not exist in the app
- **THEN** that entry is ignored

### Requirement: Saved "Turbo Target" choices migrate to "Boost Target"
Any persisted choice that names the signal formerly called "Turbo Target" — a signal in a Gráficos
panel, a hidden/shown Dados column, the X or a Y signal of the XY tab, the sparkline signal, or a
custom axis range from Configurações — SHALL be restored as "Boost Target", keeping its position,
order and values, without showing an error. If both names are present in the same saved list, the
signal SHALL appear once.

#### Scenario: Chart panel saved with the old name
- **WHEN** the user reloads with a saved chart layout in which a panel plots "Turbo Target"
- **THEN** that panel plots "Boost Target" in the same position

#### Scenario: Custom axis range saved with the old name
- **WHEN** the user reloads with a saved custom range for "Turbo Target"
- **THEN** "Boost Target" uses that range

#### Scenario: XY or sparkline saved with the old name
- **WHEN** the user reloads with the XY tab or the sparkline set to "Turbo Target"
- **THEN** they are set to "Boost Target"

### Requirement: The last Telemetria screen persists
The app SHALL persist, across reloads, which screen the user last had open within Telemetria, so that
the Telemetria destination reopens it.

#### Scenario: Reopening after a reload
- **WHEN** the user reloads after leaving Painéis and then activates Telemetria from another
  destination
- **THEN** Painéis is shown

#### Scenario: Saved screen is unknown
- **WHEN** the stored screen is missing or no longer exists
- **THEN** the Telemetria screen opens

### Requirement: Dashboard choices persist
The app SHALL persist, across reloads, the active dashboard of each orientation and the graph time
window. A missing or unreadable value SHALL fall back to the first dashboard and to 30 seconds,
without an error.

#### Scenario: Reload
- **WHEN** the user reloads after leaving Painéis on "Gráficos"
- **THEN** Painéis opens on "Gráficos" in that orientation

### Requirement: Recordings survive reloads
Recordings SHALL be kept in the browser's storage across reloads and closings, and the app SHALL ask
the browser for persistent storage when recording.

#### Scenario: Reopening
- **WHEN** the app is reopened after recordings were made
- **THEN** they are all listed, without their rows being loaded into memory

### Requirement: Dashboards persist
The user's dashboards, their order and the active one of each orientation SHALL survive reloads and
app updates. A stored dashboard or widget that cannot be read SHALL be dropped without losing the
others.

#### Scenario: One damaged widget
- **WHEN** the stored data has a widget overlapping another
- **THEN** that widget is dropped and every dashboard loads

### Requirement: Alarms persistence
The alarms and the silence time SHALL survive a reload. Unreadable entries SHALL be discarded one by
one without breaking the screen, and a refused write SHALL leave the screen unchanged.

#### Scenario: Corrupted entry
- **WHEN** one saved alarm is malformed
- **THEN** the others are restored

### Requirement: Table origins and partial maps persist
A reload SHALL restore which tables each reference and the edit have, their values,
origins and axes, and the base file used for export. A map saved by a version without table origins SHALL be restored
with its three tables attributed to the saved file, keeping every edit and without an error.

#### Scenario: Reload after a partial import
- **WHEN** VE was imported from another file and the user reloads
- **THEN** every table comes back with its values and origin

#### Scenario: Reload with a single table
- **WHEN** only VE is loaded and the user reloads
- **THEN** VE is restored and the other tables are still not loaded

#### Scenario: Map saved by the previous version
- **WHEN** the app starts after the update with a saved, edited map
- **THEN** the three tables are restored with their edits and show the saved file as their origin

#### Scenario: Edit just before an import
- **WHEN** the user edits a cell and immediately imports that table from a file
- **THEN** after a reload the edit keeps the edited value and the file reference has the imported one

#### Scenario: Map saved before references
- **WHEN** the app starts after the update with a saved map holding file and ECU tables
- **THEN** file tables are in the file reference, ECU tables in the ECU reference and every edited
  value and axis is in the edit

### Requirement: Settings persist
A reload SHALL restore the settings groups of both references and of the edit. For a map saved before
a group existed, each reference SHALL get it from the lines it already keeps (the saved base file, or
the lines read from the ECU), and the edit SHALL get none until the user copies it. A group left out
of a later import or reading SHALL stay out.

#### Scenario: Reload with edits
- **WHEN** the user edits Shift Light and reloads
- **THEN** the edited value is there

#### Scenario: Map saved before settings
- **WHEN** the app starts after the update with a saved map imported from a complete file
- **THEN** every group appears in the file reference and not in the edit

#### Scenario: Map saved with only two groups
- **WHEN** the saved map has acceleration and RPM control, with edits, and the app starts
- **THEN** those stay as saved and Injeção appears in the references, not in the edit

#### Scenario: Group left out at import
- **WHEN** the user imports a file selecting only Injeção and reloads
- **THEN** Partida is not added to the file reference

### Requirement: Compensations persist
A reload SHALL restore the curves of both references and of the edit, and the item last used in
Combustível and in Ignição. For a saved map without them, each reference SHALL get them from the lines
it already keeps, and the edit SHALL get none until the user copies it.

#### Scenario: Map saved before curves
- **WHEN** the app starts after the update with a saved map imported from a complete file
- **THEN** the seven curves are in the file reference and not in the edit

### Requirement: Gear speeds of saved maps
For a map saved before the gear speeds existed, each saved Câmbio SHALL get them from the `#G02` line
of its source and SHALL be dropped when there is none. Unlike a new group, a saved Câmbio edit SHALL
keep its divisor and get the speeds of the saved base file, or else of the lines read from the ECU,
and SHALL be dropped when neither has `#G02`.

#### Scenario: Edit of the divisor
- **WHEN** the app starts after the update with a map imported from a complete file and an edited
  divisor
- **THEN** the edit keeps the divisor and shows the speeds of the file

#### Scenario: Map read from the ECU
- **WHEN** the saved map has a Câmbio read from the ECU before the update and no file
- **THEN** Câmbio is not in the ECU reference until it is read again

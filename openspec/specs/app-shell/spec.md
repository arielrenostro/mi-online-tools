# app-shell Specification

## Purpose

Defines the frame every screen plugs into: the five primary destinations, the navigation bar or rail,
the title bar, the Telemetria hub, the connection indicator and the immersive mode.

## Requirements

### Requirement: Primary destinations
The app SHALL offer exactly five primary destinations, in this order: Início, Telemetria, Mapas, ECU
and Ajustes, each with an icon and a label, and SHALL mark the one the current screen belongs to. No
destination SHALL require a map, a log or a connection to be opened.

#### Scenario: Opening with nothing loaded
- **WHEN** there is no map, no log and no connection
- **THEN** all five destinations can be opened

#### Scenario: Datalog belongs to Telemetria
- **WHEN** the user is on any Datalog tab
- **THEN** Telemetria is marked as the current destination

### Requirement: Navigation bar adapts to the screen
On a portrait screen narrower than 600 px the destinations SHALL be in a bar at the bottom; otherwise,
including a phone held in landscape, in a rail on the left. All five SHALL be visible and tappable on
a screen 360 px wide, without horizontal scrolling of the page.

#### Scenario: Portrait phone
- **WHEN** the app is shown on a 360 px wide portrait screen
- **THEN** the five destinations are in a bottom bar, each with a touch target of at least 48 px

#### Scenario: Rotating the phone
- **WHEN** the phone is turned to landscape
- **THEN** the destinations move to a rail on the left and the current screen is kept

#### Scenario: Desktop
- **WHEN** the app is shown in a desktop window
- **THEN** the destinations are in a rail on the left

### Requirement: Destinations remember their last screen
Activating a destination SHALL reopen the screen last shown within it. Activating the current
destination again SHALL open its first screen.

#### Scenario: Coming back
- **WHEN** the user leaves Painéis for Mapas and then activates Telemetria
- **THEN** Painéis is shown

#### Scenario: Activating the current destination
- **WHEN** the user is on Painéis and activates Telemetria
- **THEN** the Telemetria screen is shown

### Requirement: Title bar
Every screen SHALL show a title bar with its title. Screens below a destination's first screen SHALL
also show a back control. The title bar and navigation SHALL NOT show the map's file name.

#### Scenario: Back from an internal screen
- **WHEN** the user activates the back control on Painéis or on a Datalog tab
- **THEN** the Telemetria screen is shown

#### Scenario: First screen of a destination
- **WHEN** the user is on Início, Telemetria, Mapas, ECU or Ajustes
- **THEN** the title bar has no back control

### Requirement: Telemetria screen
The Telemetria screen SHALL present a card for Painéis, a card for Gravações, a card for Datalog and
a card for Alarmes, in this order, each with an icon, a title and a short description.

#### Scenario: Opening a card
- **WHEN** the user taps "Painéis", "Gravações", "Datalog" or "Alarmes"
- **THEN** the app opens Painéis, Gravações (see `datalog-recordings`), Datalog on the tab last
  used, or Alarmes (see `live-alarms`)

### Requirement: Connection indicator on the ECU destination
The ECU destination SHALL show the state of the connection on every screen: off, bridge only, in
progress, connected or needing attention. Each state SHALL be distinguishable by shape or icon, not
by color alone, and SHALL be exposed as text to assistive technology. Screens that name the state in
one text SHALL say how far the connection got.

#### Scenario: Data stops while on another screen
- **WHEN** the user is in Mapas or Datalog and no valid frame arrives for 3 seconds
- **THEN** the ECU destination shows that the connection needs attention

#### Scenario: Never connected
- **WHEN** the connection was not started or was cancelled
- **THEN** the ECU destination shows no connection mark, and the screens that name the state say
  "Sem ponte", or "Sem Master" in Serial mode

#### Scenario: Bridge without a Master
- **WHEN** the bridge has answered and no Master is connected or being connected
- **THEN** the ECU destination and the Início status show a ring with a center dot, and the screens
  that name the state say "Ponte ok · sem Master"

#### Scenario: Notice on Painéis
- **WHEN** Painéis is open and the Master is not connected
- **THEN** the notice shows the state text alone, with the link "Conectar na ECU"

### Requirement: Immersive mode
A screen that offers immersive mode SHALL hide the navigation and the title bar and, where the
browser allows it, take the whole device screen. A tap SHALL reveal an exit control for a few
seconds. The system back action and, on a keyboard, Escape SHALL leave immersive mode.

#### Scenario: Entering and leaving
- **WHEN** the user enters immersive mode, taps the screen and activates the exit control
- **THEN** the same screen is shown again with navigation and title bar

#### Scenario: Back action
- **WHEN** the user performs the system back action in immersive mode
- **THEN** immersive mode ends and the screen does not change

#### Scenario: Browser without full screen support
- **WHEN** the browser cannot take the whole screen
- **THEN** the app still hides its own navigation and title bar

### Requirement: Navigation hides on Painéis
On Painéis, the navigation, the title bar and the dashboard position indicator SHALL be shown on
entering, on changing dashboard and on any tap, and SHALL hide after 4 seconds without interaction.
Hidden, they SHALL NOT cover any widget. Leaving Painéis SHALL show them.

#### Scenario: Idle
- **WHEN** Painéis stays 4 seconds without a touch
- **THEN** navigation, title bar and indicator disappear and the grid takes their space

#### Scenario: Tap
- **WHEN** the user taps the screen while they are hidden
- **THEN** they reappear and the 4 seconds restart

### Requirement: Dashboard editing screens
The title bar of Painéis SHALL offer "Editar painéis", opening the dashboard list, whose back control
returns to Painéis. The back control of the editor SHALL return to the list. Both screens belong to
Telemetria, and activating Telemetria from another destination SHALL reopen Painéis.

#### Scenario: Back from the list
- **WHEN** the user activates the back control on the dashboard list
- **THEN** Painéis is shown

### Requirement: Safe areas
The page SHALL declare `viewport-fit=cover`, and no content or control SHALL sit under the Dynamic
Island, the status bar or the home indicator. Installed on iOS, the status bar is the opaque
`default` one and the page starts below it: a translucent bar makes iOS 26 blur the top of the page. With the app bars shown, the title bar and the
navigation absorb the insets (the side rail grows by the left inset); in full screen or with the
navigation hidden, the content area absorbs them itself.

#### Scenario: Full screen on a phone with a Dynamic Island
- **WHEN** the installed app shows the Painéis in full screen
- **THEN** the top of the screen is not blurred, and the widgets stay clear of the island and the
  home indicator

### Requirement: No system blur at the top
At the top of the screen there SHALL always be an opaque, full-width `sticky` or `fixed` element
without `backdrop-filter`: the title bar or, without it (full screen, hidden navigation), a thin strip
in the background colour. iOS 26+ blurs the top of an installed web app that has none.

#### Scenario: Title bar on an installed iPhone app
- **WHEN** the user opens any screen of the installed app
- **THEN** the title is sharp and the status bar area takes the colour of the bar

### Requirement: The document never scrolls
The document SHALL be exactly as tall as the visible area and SHALL NOT scroll or bounce; each screen
scrolls inside the content area, between the title bar and the navigation.

#### Scenario: Dragging on a screen that fits
- **WHEN** the user drags vertically on the Painéis on an installed iPhone app
- **THEN** the page does not move and nothing slides under the status bar

### Requirement: No accidental zoom
The app SHALL NOT zoom the page on a double tap, nor when a form field gets focus (the viewport
declares `maximum-scale=1`).

#### Scenario: Tapping twice or typing
- **WHEN** the user taps a control twice in a row or focuses a text field on a phone
- **THEN** the page keeps its scale

### Requirement: Alarm screens and layer
The alarm list SHALL go back to Painéis when opened from its title bar and to Telemetria otherwise,
and the alarm editor to the list, both belonging to Telemetria. The shell SHALL host the alarm cards
below the title bar, over the content of every screen (see `live-alarms`); they may cover the bottom
navigation.

#### Scenario: Coming back to Telemetria
- **WHEN** the user leaves the alarm list for Mapas and then activates Telemetria
- **THEN** the alarm list is shown

#### Scenario: Back to Painéis
- **WHEN** the user opens the list from Painéis, edits an alarm, returns to the list and activates back
- **THEN** Painéis is shown

#### Scenario: Back to Telemetria
- **WHEN** the user opens the list from the Telemetria card and activates back
- **THEN** the Telemetria screen is shown

### Requirement: Recording button on Painéis
The title bar of Painéis SHALL offer one recording button whose action follows the recording state:
"Iniciar gravação" when none is open, "Pausar gravação" while recording and "Retomar gravação" while
paused. Each state SHALL be distinguishable by icon, not by color alone. "Iniciar gravação" SHALL be
disabled while the Master is not streaming. It SHALL act on the same recording as Gravações.

#### Scenario: Start and pause without leaving
- **WHEN** the Master is streaming and the user activates the button twice
- **THEN** a recording starts and is then paused, and Painéis stays on screen

#### Scenario: Resume
- **WHEN** a recording is paused and the user activates the button
- **THEN** the same recording continues

#### Scenario: No data
- **WHEN** no recording is open and the Master is not streaming
- **THEN** the button is shown disabled

#### Scenario: Automatic recording
- **WHEN** a recording started by itself and the user opens Painéis
- **THEN** the button offers "Pausar gravação"

### Requirement: Alarms shortcut on Painéis
The title bar of Painéis SHALL offer "Alarmes", with a bell icon, opening the alarm list. It SHALL be
available without a connection.

#### Scenario: Opening from Painéis
- **WHEN** the user activates the bell
- **THEN** the alarm list is shown

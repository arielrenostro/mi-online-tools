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
The Telemetria screen SHALL present a card for Painéis, a card for Gravações and a card for Datalog,
in this order, each with an icon, a title and a short description.

#### Scenario: Opening a card
- **WHEN** the user taps "Painéis", "Gravações" or "Datalog"
- **THEN** the app opens Painéis, Gravações (see `datalog-recordings`), or Datalog on the tab last
  used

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
  "Sem ponte"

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

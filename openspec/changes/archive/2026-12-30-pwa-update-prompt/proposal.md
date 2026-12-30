# Proposal

## Why

A new deploy is installed silently and only takes effect on a later load, so an app left open (typical
of the installed app on a phone) keeps running an old version and the user never knows.

## What Changes

- A dialog appears as soon as a new version is detected, offering "Atualizar agora" and "Depois".
- The dialog appears even with the ECU connected; it then warns that updating drops the connection and,
  if recording, that the recording ends.
- The new version no longer takes over by itself: it waits for the user's choice (or for every app
  window to be closed).
- The app looks for a new version on opening, on returning to the foreground and every hour.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `pwa`: automatic silent updates are replaced by user-confirmed updates.

## Impact

- `frontend/vite.config.ts` (`registerType`), `frontend/tsconfig.json`, `frontend/package.json`
  (`workbox-window`), a new dialog component mounted from `App.tsx`.
- Reads the live connection and recording stores; neither changes.
- No change to hosting: the `no-cache` rules already cover the update files.

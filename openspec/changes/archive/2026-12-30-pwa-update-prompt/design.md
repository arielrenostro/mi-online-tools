# Design

## Context

`vite-plugin-pwa` 0.21 with `registerType: 'autoUpdate'` and no registration code in the app: the
generated `registerSW.js` only registers the worker, which skips waiting and claims open pages.

## Goals / Non-Goals

**Goals:** tell the user about a new version and let them choose when to reload.

**Non-Goals:** release notes, version number on screen, forced updates, resuming the connection or a
recording after the reload.

## Decisions

- **`registerType: 'prompt'` + `useRegisterSW` (`virtual:pwa-register/react`).** The new worker waits
  until told to skip. Alternative: keep `autoUpdate` and reload on `controllerchange` — rejected, the
  old precache is already gone by then and "Depois" would mean nothing.
- **Own dialog component mounted in `App.tsx`**, styled like `ConfirmDialog`. A toast disappears after
  6 s. `ConfirmDialog` itself is not reused if its fixed cancel/`×` behaviour or stacking order does
  not fit; it must sit above other modals and full-screen mode.
- **Warning text derived from state at render time** (live connection, recording), so it follows
  changes while the dialog is open. The text is a pure function, unit tested.
- **Flush the recording before reloading.** "Atualizar agora" awaits the recorder's flush, then calls
  `updateServiceWorker(true)`, instead of relying only on `pagehide`.
- **Update check:** `registration.update()` on `visibilitychange` to visible and on an hourly timer;
  failures (offline) are ignored.
- **`clientsClaim` plus our own `controllerchange` reload.** Without them a page from the very first
  visit is uncontrolled: the next version would take over without asking, and the library would not
  reload after the click.
- **"Depois" is in-memory only.** Nothing is persisted, so the next page load asks again if the worker
  is still waiting.

## Risks / Trade-offs

- Reload drops the ECU connection and ends the recording → stated in the dialog; the user decides.
- An unsaved dashboard editor draft is lost on reload → "Depois" lets the user save first.
- Another open tab that already showed the dialog reloads when one tab updates → accepted; multiple
  tabs are not a supported flow.

## Migration Plan

Clients on the current build have no dialog code: the first build with `prompt` installs and waits
until every app window is closed. From the following deploy on, the dialog appears. Rollback: deploy
with `autoUpdate` again.

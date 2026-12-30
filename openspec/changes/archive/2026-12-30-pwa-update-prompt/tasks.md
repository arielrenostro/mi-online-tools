# Tasks

## 1. Update flow

- [x] 1.1 Set `registerType: 'prompt'`, add `workbox-window` and the `vite-plugin-pwa/react` types; verify `npm run build` passes and `dist/sw.js` only skips waiting on message
- [x] 1.2 Write the pure function that builds the warning text from connection and recording state; verify with unit tests for idle, connected, recording and paused
- [x] 1.3 Add the update dialog with `useRegisterSW`, mounted in `App.tsx`, with "Atualizar agora" (flush recording, then update) and "Depois"; verify on `npm run preview` by rebuilding with the app open: dialog appears, "Depois" keeps the old version, "Atualizar agora" reloads on the new one
- [x] 1.4 Check for updates on return to foreground and hourly, ignoring errors; verify a rebuild is detected on refocus and that offline refocus logs no uncaught error

## 2. Integration

- [x] 2.1 With the simulator recording, accept an update; verify both warnings show, the recording is listed with its rows, and the reload also happens on a first-visit session (add the `controllerchange` fallback if not)
- [x] 2.2 Verify the dialog is above full-screen mode and open modals

## Workflow follow-up

- Archive the change to apply the `pwa` spec delta.

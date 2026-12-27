# Architecture Overview

DSH Better Shortcut is a Cordis bundle. `cordis.patch.yml` registers one entry. The host entry in `src/index.ts` declares live `shortcuts` and `inputBehavior` settings with defaults from `src/config.ts`. Features run in the DSH Web and Desktop clients without calling a model.

| Module | Responsibility |
| --- | --- |
| `src/client/index.tsx` | Register locale, shortcut commands, sidebar slot occupant, and subscriptions; navigate via host services |
| `settings/SettingsPanel.tsx` | Display both sections and save individual fields |
| `type-to-focus.ts` | Check the typing context and restore the current draft caret |
| `row-registry.ts` | Maintain mounted row anchors and resolve live sidebar position |
| `numbering.ts` | Pure ranking and inverse slot lookup |
| `keycaps.ts` | Stable command IDs, default bindings, effective keycap rendering |
| `reveal.ts` | Track platform modifier state |
| `KeycapBadge.tsx` | Mount anchor and render keycap hint |
| `locale.ts` | English and Chinese command labels and blocked reasons |

The client subscribes through `configForms` and registers or removes each feature independently. The `plugins.bundle.config` slot displays the controls on the plugin page. Each change writes one field against the revision shown in the form to avoid overwriting another window’s changes.

Typing resolves the current session from the main conversation surface and calls the session input’s `focus()` before native text input. The editor handles the first character and composition.

The badge registers an anchor with the row registry; session and workspace snapshots filter the rows. The same position map feeds shortcut resolution and the hint. Navigation uses `uiWorkspace.openSession` rather than simulating a sidebar click.

Effects dispose registrations and observers on unload; row attachment disposers are token-checked so stale cleanup cannot remove a newer attachment.

Read [Visibility and Numbering](visibility-and-numbering.md), then [Shortcut Runtime](shortcut-runtime.md).

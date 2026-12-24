# Architecture Overview

DSH Better Shortcut is a Cordis bundle. The host entry (`src/index.ts`) exports the plugin name and a no-op `apply`; `cordis.patch.yml` inserts the bundle. The behavior runs in DSH's web client, including the web client embedded in Desktop. No model calls or separate server are needed for switching.

| Module | Responsibility |
| --- | --- |
| `src/client/index.tsx` | Register locale, shortcut commands, sidebar slot occupant, and subscriptions; navigate via host services |
| `row-registry.ts` | Maintain mounted row anchors and resolve live sidebar position |
| `numbering.ts` | Pure ranking and inverse slot lookup |
| `keycaps.ts` | Stable command IDs, default bindings, effective keycap rendering |
| `reveal.ts` | Track platform modifier state |
| `KeycapBadge.tsx` | Mount anchor and render keycap hint |
| `locale.ts` | English and Chinese command labels and blocked reasons |

The client declares DSH services `layout`, `locale`, `shortcuts`, `slots`, `sessions`, `workspaces`, and `uiWorkspace`. The `sidebar.session.row.trailing` slot receives one badge occupant per rendered conversation row, keyed by its session ID.

The badge registers an anchor with the row registry; session and workspace snapshots filter the rows. The same position map feeds shortcut resolution and the hint. Navigation uses `uiWorkspace.openSession` rather than simulating a sidebar click.

Effects dispose registrations and observers on unload; row attachment disposers are token-checked so stale cleanup cannot remove a newer attachment.

Read [Visibility and Numbering](visibility-and-numbering.md), then [Shortcut Runtime](shortcut-runtime.md).

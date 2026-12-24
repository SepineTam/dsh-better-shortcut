# Platforms

The default shortcut uses the primary modifier plus digits 1–9. Behavior depends on the runtime as well as the operating system.

| Runtime | Reveal modifier | Default switch | Customization |
| --- | --- | --- | --- |
| macOS Desktop | Command | Command + 1–9 | Fixed |
| Windows Desktop | Control | Ctrl + 1–9 | Fixed |
| Linux Desktop | Control | Ctrl + 1–9 | Host shortcut catalog |
| Web browser | Command on macOS; Control elsewhere | None | Bind through the host if an allowed binding is available |

macOS and Windows Desktop use fixed shortcuts to avoid native keyboard interception leaving the hints stuck. Both top-row digits and numeric keypad 1–9 are recognized by this fixed handler in 1.0.3.

Linux Desktop uses the host's ordinary shortcut commands, with top-row digit defaults. Do not assume keypad equivalence on Linux or Web.

In Web, the browser reserves primary-modifier digits for switching tabs. The plugin intentionally supplies no default Web binding. If your DSH version exposes an editable binding for these commands, choose a non-conflicting chord accepted by the host. Hold the primary modifier to reveal the effective keycap, then press the configured chord. Unbound or unusable commands do not show hints.

For the version requirements and supported behavior, see [Quick Start](../quick-start.md) and [shortcuts reference](../reference/shortcuts.md).

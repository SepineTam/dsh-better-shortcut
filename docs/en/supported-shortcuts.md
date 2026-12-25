# Supported Shortcuts

| Action | macOS Desktop | Windows Desktop | Linux Desktop | Web | When active |
| --- | --- | --- | --- | --- | --- |
| Reveal hints | Hold Command | Hold Ctrl | Hold Ctrl | Hold platform primary modifier | Eligible rows with usable bindings |
| Switch to conversation 1–9 | Command + 1–9 | Ctrl + 1–9 | Ctrl + 1–9 | No default | Target slot exists; no dialog |
| Export current conversation log | Command + S | Ctrl + S | Ctrl + S | Leaves browser Save Page unchanged | A non-empty conversation is open and DSH provides Download Session Log |
| Hide hints | Release Command | Release Ctrl | Release Ctrl | Release primary modifier | Hints are revealed |

The top-row and numeric-keypad digits represent the same switching action on macOS and Windows Desktop. Linux uses the regular host shortcut binding; keypad equivalence is not asserted there.

The export shortcut starts DSH’s built-in ZIP download without showing the DSH download progress or success notice. The system save dialog is unchanged; failures to start the download still show an error. **Download Session Log** in the conversation header menu is unchanged.

These are defaults, not additional bindings for arbitrary DSH actions. Slot 0 is not assigned. The plugin does not add shortcuts for new conversations, archiving, or closing tabs.

See [Switching Conversations](guide/command-number.md) for the numbering rules and [Platforms](guide/platforms.md) for configuration details.

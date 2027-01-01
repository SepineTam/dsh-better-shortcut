# Supported Shortcuts

| Action | macOS Desktop | Windows Desktop | Linux Desktop | Web | When active |
| --- | --- | --- | --- | --- | --- |
| Reveal hints | Hold Command | Hold Ctrl | Hold Ctrl | Hold platform primary modifier | Eligible rows with usable bindings |
| Switch to conversation 1–9 | Command + 1–9 | Ctrl + 1–9 | Ctrl + 1–9 | No default | Target slot exists; no dialog |
| Switch to the previous or next conversation | ⌘↑ / ⌘↓ | Not supported | Not supported | Not supported | The sidebar has a neighbor; successive presses work without interrupting active editing |
| Find in conversation | Command + F | Ctrl + F | Ctrl + F | Command / Ctrl + F | The current transcript is visible and no dialog is open |
| Export current conversation log | Command + S | Ctrl + S | Ctrl + S | Leaves browser Save Page unchanged | A non-empty conversation is open and DSH provides Download Session Log |
| Hide hints | Release Command | Release Ctrl | Release Ctrl | Release primary modifier | Hints are revealed |

The top-row and numeric-keypad digits represent the same switching action on macOS and Windows Desktop. Linux uses the regular host shortcut binding; keypad equivalence is not asserted there.

The export shortcut starts DSH’s built-in ZIP download without showing the DSH download progress or success notice. The system save dialog is unchanged; failures to start the download still show an error. **Download Session Log** in the conversation header menu is unchanged.

These are defaults, not additional bindings for arbitrary DSH actions. Slot 0 is not assigned. The plugin does not add shortcuts for new conversations, archiving, or closing tabs.

See [Switching Conversations](guide/command-number.md) for the numbering rules and [Platforms](guide/platforms.md) for configuration details.

## Type in the conversation

In builds with these controls, open **Plugins → dsh-better-shortcut**. Under **Shortcuts**, toggle numbered switching with hints, conversation search, desktop log export, or adjacent switching on macOS Desktop individually. Each starts enabled. DSH saves changes to the current profile.

Under **Typing**, turn on **Focus the message box when typing in the conversation**. This option starts off.

1. Type `AB` in a draft and place the caret between the letters.
2. Click a blank part of the main conversation and type `hello`.
3. The draft should read `AhelloB` and remain unsent.

The plugin leaves other inputs, sidebars, trace views, menus, dialogs and text selections alone. If you left draft text selected, click in the message box to place the caret before typing again.

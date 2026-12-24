# Shortcut Runtime

## Two registration paths

On Desktop macOS/Windows, the plugin registers fixed catalog entries and observes fixed input directly. This avoids native Electron chord interception losing modifier keyup events (the 1.0.2 fix). The handler accepts only clean keydown events with exactly the platform primary modifier and a physical `Digit1`–`Digit9` or `Numpad1`–`Numpad9` code (keypad support since 1.0.3).

On other runtimes the plugin registers ordinary commands with regions `page` and `editable`, no modals, and desktop-specific defaults. Web intentionally has no default. The resolver provides a localized blocked reason when a dialog is open or the slot does not exist. Stable IDs use `better-shortcut.switch.slot-N` because each dotted segment in the native bridge must begin with a letter.

## Select and open

1. Reject contexts that would block a switch, including a modal dialog.
2. Resolve the requested slot against a fresh registry snapshot.
3. If no target exists, do not navigate.
4. If the current session owns `mainView` and no global panel covers it, skip redundant navigation.
5. Otherwise call `ctx.uiWorkspace.openSession(target)`.

The fixed input path consumes recognized chords before its modal and target checks. Ordinary commands use the host's handled/blocked contract.

## Reveal state and effective labels

`ModifierReveal` observes keydown, keyup, pointerdown/move, blur and visibility changes. It tracks held primary keys and a fallback for gestures that arrive with a modifier already down. It does not consume keyboard input. Pointer events that report the modifier up can repair a missed keyup.

`keycapAt` reads the ready normal catalog; missing, conflicting, invalid or unbound entries return null. `fixedKeycapAt` reads the fixed catalog. Badges are shown only when a rank, usable keycap and active modifier coexist.

See [the behavior reference](../reference/shortcuts.md) for user-facing edge cases.

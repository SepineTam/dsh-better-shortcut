# Shortcuts and Behavior Reference

## Commands

The nine command IDs are `better-shortcut.switch.slot-1` through `better-shortcut.switch.slot-9`. The English label is “Switch to visible conversation N”; the Chinese label is “切换到第 N 个可见对话”.

Each default binding uses the physical code `DigitN` and the modifier `primary`. macOS and Windows Desktop additionally accept `NumpadN` via the fixed input handler; Web has no default.

## Edge cases

| Situation | Behavior |
| --- | --- |
| Draft/blank or missing session | Excluded from numbering |
| Archived, side or subagent session | Excluded |
| Collapsed or unmounted row | Excluded |
| More than nine eligible rows | No positions beyond nine |
| Reordering or group folding | Recompute ranks |
| Empty slot | No switch |
| Modal dialog active | No switch |
| Already displaying target conversation | No redundant navigation |
| Global main panel covers target | Open the conversation |
| Shortcut preferences not ready | No effective hint |
| Editable binding missing, invalid or conflicting | No effective hint |

On the fixed Desktop path, repeated, composing, already-prevented, Alt/Shift and mixed Command+Control gestures are ignored. A recognized fixed digit chord is consumed even if a dialog is active or the target is absent, but it does not open a conversation in those states. Ordinary commands report blocked states through DSH.

See [runtime internals](../technical/shortcut-runtime.md) for the implementation.

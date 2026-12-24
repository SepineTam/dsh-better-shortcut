# FAQ

## Why do I not see numbers?

Open the sidebar, expand a group containing non-blank conversations, and hold Command (macOS) or Ctrl (Windows/Linux). Confirm that the plugin is enabled and the running DSH version satisfies its declared compatibility range. Hints are hidden normally, when shortcut preferences are not ready, or when an editable binding is unbound or conflicts.

## Why does Command/Ctrl + number switch browser tabs?

Web browsers reserve these keys. Use DSH Desktop for the defaults; see [platform support](../guide/platforms.md) if you use Web.

## Why did a conversation's number change?

Numbers represent current positions, not session identities. Moving, folding or removing a row can change later positions. Read the hints again before switching.

## Can I switch to the tenth conversation?

No. Only slots 1–9 are registered. You can select the tenth row normally or change the sidebar arrangement.

## Why does the shortcut not switch while a dialog is open?

This is intentional. DSH keeps the dialog active rather than navigating to a conversation behind it. Close the dialog and try again.

## What if hints remain after releasing the modifier?

Release the key, move the pointer inside DSH or switch focus away and back. The modifier observer clears stale state on appropriate key or pointer events, blur and document hiding. Upgrade to at least 1.0.2 for the native chord keyup fix; 1.0.3 adds keypad handling.

## How do I report a problem?

Open a [GitHub issue](https://github.com/SepineTam/dsh-better-shortcut/issues). Include the DSH and plugin versions, OS, Desktop/Web runtime, keyboard layout, exact keys, sidebar state, and a screenshot or short recording with private conversation titles removed.

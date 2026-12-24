# Use Cases

These three examples use the default DSH Desktop shortcuts: Command (⌘) on macOS and Ctrl on Windows/Linux. Read the current sidebar hints rather than memorizing a conversation's number.

## 1. Switch back and forth between two tasks

**Start:** two non-blank conversations, “Data cleaning” and “Literature notes”, appear in that order in an expanded sidebar. Data cleaning is open in the main conversation view.

1. Hold Command or Ctrl and confirm that Data cleaning has hint 1 and Literature notes has hint 2.
2. Press 2 while holding the modifier (**⌘2** or **Ctrl+2**), then release the keys.
3. To return, hold the modifier again, check that Data cleaning still has hint 1, and press 1 (**⌘1** or **Ctrl+1**).

**Result:** the main title changes from Data cleaning to Literature notes and back. The hints disappear after releasing the modifier. Switching does not send a message or edit the existing conversations.

![Illustration of switching between two conversations](../assets/switch-two-tasks.svg)

*Illustration, not a Desktop screenshot: slot 2 opens Literature notes.*

## 2. Recheck positions after folding a group

**Start:** an expanded first group contains Data cleaning (slot 1). A second expanded group contains Literature notes (slot 2) and Draft (slot 3). All three are existing, eligible conversations. Literature notes is open.

1. Hold Command or Ctrl and confirm the three positions, then release the modifier.
2. Click the fold control of the first group to hide Data cleaning. Leave the second group expanded.
3. Hold the modifier again. Confirm that Literature notes now has hint 1 and Draft has hint 2.
4. Press 2 while holding the modifier (**⌘2** or **Ctrl+2**), then release.

**Result:** the hidden Data cleaning row no longer consumes a position. The hints are renumbered, and the main title changes from Literature notes to Draft. If the actual order differs, use the hints displayed after folding.

![Illustration of position changes when a group is folded](../assets/fold-and-rerank.svg)

*Illustration, not a Desktop screenshot: folding the first group renumbers the remaining eligible rows.*

## 3. Return to a conversation from the Plugins panel

**Start:** Data cleaning is open, and its row has hint 1. The sidebar remains expanded and the conversation is not archived.

1. Open **Plugins** from the main navigation. Confirm that the main area displays the Plugins panel, and close any open dialog.
2. Hold Command or Ctrl and read the hint beside Data cleaning.
3. If the hint is still 1, press **⌘1** or **Ctrl+1**. Release the modifier.

**Result:** the Plugins panel gives way to the Data cleaning conversation, and its title appears in the main view. This works even when Data cleaning was the conversation open before you entered Plugins.

![Illustration of returning to a conversation from another main panel](../assets/return-from-panel.svg)

*Illustration, not a Desktop screenshot: the slot shortcut restores the conversation view.*

See [Switching Conversations](guide/command-number.md) for eligibility and [FAQ](reference/faq.md) if a shortcut does not change the view.

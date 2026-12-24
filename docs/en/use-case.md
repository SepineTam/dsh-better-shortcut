# Use Cases

Examples below illustrate the position rules, not permanent shortcut assignments. The diagrams are explanatory illustrations, not screenshots of DSH Desktop.

## Jump between two tasks

You have two non-blank conversations, “Data cleaning” and “Literature notes”, in that order in an expanded sidebar.

Hold the primary modifier, read the second hint, and press 2. Expected result: the main view displays Literature notes. Hold the modifier again and press 1 to return to Data cleaning.

![Illustration: pressing Command and slot 2 selects the second conversation](../assets/switch-two-tasks.svg)

## Work with folded groups

A group contains “Data cleaning”; another contains Literature notes and “Draft”. Fold the first group, hold the primary modifier again, and read the new numbers. Expected result: Literature notes is slot 1 and Draft is slot 2, provided all three were eligible originally and the latter two remain laid out.

![Illustration: folding the first group changes the slot numbers](../assets/fold-and-rerank.svg)

## Return from another main panel

Keep an existing conversation in the sidebar, open another main panel such as Plugins, and hold the primary modifier. Press the number assigned to that conversation. Expected result: DSH returns to the selected conversation rather than leaving the other panel open. If a modal dialog is open instead, close it before switching.

![Illustration: pressing the assigned shortcut returns to the conversation](../assets/return-from-panel.svg)

See [Switching Conversations](guide/command-number.md) for eligibility and [FAQ](reference/faq.md) for troubleshooting.

## Multiple research conversations: choose the target before pressing a number

Imagine your sidebar has “Regression”, “Literature”, “Methods”, and “Report”. You are reading the Regression conversation and want to see Methods without reaching for the mouse.

1. Hold the modifier and look for the hint next to Methods.
2. If it reads 3, press 3 while holding the modifier. Do not count hidden groups yourself.
3. Once Methods appears, release the modifier and continue typing or reading there.
4. Later, reveal the hints again before returning to Regression.

The main conversation changes, but this operation doesn't send a prompt or edit any messages in the sessions. You can continue switching between the separate conversations.

## When a number does nothing

If you press Ctrl/Command + 9 with only two eligible conversations, there is no ninth target. Go back to the sidebar and hold the modifier again: the hints tell you which numbers are currently available. If a dialog is open, close it first. This is not an installation failure; it means the current shortcut does not have an eligible target.

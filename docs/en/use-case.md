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

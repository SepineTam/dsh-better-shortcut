# Reading the Shortcut Hints

The small shortcut labels beside conversation rows are your guide to where each number currently leads. They are not buttons and do not change conversation names.

## Show the labels

Open your normal conversation workspace. Ensure the sidebar is expanded, then hold Command on macOS or Ctrl elsewhere. The labels are normally hidden so that the conversation list remains uncluttered. They appear while you hold the modifier.

![Diagram of conversation positions before and after a switch](../../assets/switch-two-tasks.svg)

For example, a hint such as Command + 2 means that keeping Command down and pressing 2 opens that row. Do not click the hint. If multiple conversations have similar titles, read the title beside the hint before pressing the number.

## Hide the labels

Release Command or Ctrl. The labels disappear automatically, leaving the normal sidebar.

If you are not sure which modifier you have pressed, simply release all keys and try again. If the labels appear stuck after a window switch, click or move your pointer in the DSH window or change focus away and back. See [FAQ](../reference/faq.md) if the labels remain after releasing.

## Why a label might be absent

A displayed label requires all of these:

1. The plugin must be installed and enabled in the current DSH profile.
2. The row must belong to one of the first nine eligible conversations.
3. The effective key binding must be available.
4. You must hold the correct modifier.

An eligible conversation with no usable binding may still consume a position. The plugin does not invent a replacement keyboard shortcut. See [Platforms](platforms.md) for the differences between Desktop's fixed shortcuts and editable bindings, especially Web where the default is absent.

## Use the hints when the sidebar changes

Fold an expanded group, archive a conversation using DSH's existing controls, or reorder rows. Then hold the modifier again and read the new hints. This is important: a shortcut is a current slot, not a bookmark to a specific conversation.

![Diagram of numbering changing after a group is folded](../../assets/fold-and-rerank.svg)

If the sidebar is long enough that some rows are outside the viewport, their numbers can still count if those rows are mounted and laid out. You can scroll to read their labels. For further details, see [Switching Conversations](command-number.md).

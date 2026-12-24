# Switching Conversations

## Reveal and switch

1. Open the workspace sidebar in DSH Desktop and make sure the conversations you want are listed in an expanded group.
2. Hold the platform primary modifier (Command on macOS; Control on Windows/Linux).
3. Read the hint on the target conversation and press its digit while holding the modifier.
4. Release the modifier. The target conversation should be the main view and the hints should disappear.

The slot is a position, not a permanent conversation ID. For example, if A, B and C are ordered from top to bottom, slot 2 opens B. If A is archived or its group is folded, B becomes slot 1 and C becomes slot 2, assuming they remain laid out.

## What counts as a conversation?

A row must be laid out in the sidebar and correspond to a known non-blank, non-archived session. Subagent and side sessions are excluded. Only the first nine qualifying rows receive positions. A scrolled-out row can still count if it remains mounted and laid out; numbering is not restricted to the screen's viewport.

If no row occupies a slot, nothing opens. An open dialog blocks switching. Pressing the slot for the already displayed conversation does not reload it; pressing it from another main panel returns to the conversation.

See [platform support](platforms.md) for differences, including which shortcuts can be customized.

## Next steps

Learn [how to read and reveal keycap hints](keycaps.md), then check [real-world workflows](../use-case.md) for more switching examples.

# Visibility and Numbering

## Discover the rows

Each sidebar trailing-slot occupant keeps its anchor mounted even when its hint is hidden. `RowRegistry.attach(sessionId, anchor)` records the anchor and returns a token-protected disposer.

The registry ignores disconnected anchors. It measures the closest `[role="treeitem"]` using `getClientRects()` (falling back to the anchor), then sorts surviving anchors using `compareDocumentPosition`. Measuring the row instead of the trailing element avoids incorrectly dropping a row when native hover decorations hide.

Here, visible means **has layout boxes**, not intersects the viewport. Scrolling alone does not necessarily re-rank rows.

## Rank the eligible sessions

`rankVisibleSessions` walks the ordered IDs and calls the predicate supplied by `index.tsx`. It excludes archived IDs from the workspace snapshot, missing or blank summaries, and origins `subagent` and `side`. It assigns contiguous positions 1 through 9, skipping excluded rows without consuming a slot. `invertRanks` builds the inverse array with index 0 unused.

| Row order | Eligible? | Result |
| --- | --- | --- |
| A | Yes | 1 |
| B (archived) | No | — |
| C | Yes | 2 |
| D (subagent) | No | — |
| E | Yes | 3 |

## Keep display and dispatch consistent

The registry caches its snapshot until invalidated. Attach/detach, child-list mutations in the closest tree, session/workspace updates, and shortcut configuration/catalog updates invalidate it. Badges subscribe with `useSyncExternalStore`. `resolve(position)` deliberately forces a rebuild just before a switch, so stale cached order is not authoritative for navigation.

The keycap originates in a trailing-slot decoration. In the overlay implementation, the component uses a persistent hidden anchor, a non-interactive body-level portal, viewport/ancestor clipping, and restoration of the host trailing-region visibility after hiding the hint. This changes presentation, not ranking. Refer to the [changelog](https://github.com/SepineTam/dsh-better-shortcut/blob/main/CHANGELOG.md) for the release in which a presentation change is available.

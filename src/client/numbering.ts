/** Pure position-numbering rules shared by the shortcut commands and row badges. */

/** Highest number key that can switch a conversation. */
export const MAX_SWITCH_SLOTS = 9

/**
 * Assign contiguous positions to switchable sessions in visible order.
 *
 * Positions are slots, not fixed identities: order changes and folded rows
 * re-rank the remaining visible sessions from the top. Hidden, archived and
 * otherwise non-switchable rows are skipped without consuming a position.
 * Positions above `limit` are omitted.
 *
 * @param orderedSessionIds - visible rows from top to bottom.
 * @param isSwitchable - whether a visible row may be opened by number key.
 * @param limit - highest allowed position, 1-based.
 * @returns session id to 1-based position for the first `limit` switchable rows.
 */
export function rankVisibleSessions(
  orderedSessionIds: readonly string[],
  isSwitchable: (sessionId: string) => boolean,
  limit: number = MAX_SWITCH_SLOTS,
): ReadonlyMap<string, number> {
  const ranks = new Map<string, number>()
  let position = 0
  for (const sessionId of orderedSessionIds) {
    if (position >= limit) break
    if (!isSwitchable(sessionId)) continue
    position += 1
    ranks.set(sessionId, position)
  }
  return ranks
}

/**
 * Invert a position ranking into a 1-based lookup table.
 *
 * @param ranks - output of {@link rankVisibleSessions}.
 * @returns table where index N holds the session at position N; index 0 is unused.
 */
export function invertRanks(ranks: ReadonlyMap<string, number>): readonly (string | undefined)[] {
  const slots: (string | undefined)[] = [undefined]
  for (const [sessionId, position] of ranks) {
    slots[position] = sessionId
  }
  return slots
}

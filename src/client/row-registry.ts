/**
 * Visibility probe fed by this plugin's own row-slot occupants.
 *
 * The workspace sidebar mounts a trailing occupant only while that session row
 * is rendered in the wide tree (not folded, not collapsed behind "show more",
 * not replaced by search results). Each occupant registers its own anchor;
 * the top-to-bottom order is read from those anchors' document positions.
 * Nothing outside this plugin's own nodes is queried or modified.
 */
import { invertRanks, MAX_SWITCH_SLOTS, rankVisibleSessions } from './numbering.js'

/** Immutable ranking published to row badges. */
export interface RowSnapshot {
  /** Increments whenever a rebuild produced a fresh snapshot object. */
  readonly version: number
  /** Session id to 1-based visible position, limited to slots 1..limit. */
  readonly ranks: ReadonlyMap<string, number>
  /** Position to session id; index 0 is unused. */
  readonly slots: readonly (string | undefined)[]
}

/** Injectable behavior for tests and for tightening production checks. */
export interface RowRegistryOptions {
  /** Whether a session in a rendered row may currently be opened by shortcut. */
  readonly isSwitchable: (sessionId: string) => boolean
  /** Whether a registered anchor's row is laid out; defaults to a DOM check. */
  readonly isVisible?: (anchor: Element) => boolean
  /** Document-order comparator for two anchors; defaults to DOM document order. */
  readonly compare?: (left: Element, right: Element) => number
  /** Observe child-list mutations in the containing tree; defaults to true. */
  readonly observeMutations?: boolean
  /** Highest position number, defaults to nine. */
  readonly limit?: number
}

interface AnchorRecord {
  readonly anchor: Element
  readonly token: symbol
}

const DOCUMENT_POSITION_PRECEDING = 2
const DOCUMENT_POSITION_FOLLOWING = 4

/**
 * Compare two anchors in top-to-bottom document order.
 *
 * @param left - first anchor.
 * @param right - second anchor.
 * @returns negative when left comes first, positive when right comes first, else zero.
 */
export function documentOrder(left: Element, right: Element): number {
  if (left === right) return 0
  const position = left.compareDocumentPosition(right)
  if ((position & DOCUMENT_POSITION_FOLLOWING) !== 0) return -1
  if ((position & DOCUMENT_POSITION_PRECEDING) !== 0) return 1
  return 0
}

/**
 * Whether the row containing an anchor is actually laid out on screen.
 *
 * The row element rather than the anchor is measured: the host temporarily
 * hides trailing decorations while a row is hovered, but that row still holds
 * its position. A folded sidebar, hidden drawer or display-none row has no
 * client rects and therefore does not count.
 *
 * @param anchor - a registered trailing-span element.
 * @returns true when its row has layout boxes.
 */
export function isRowVisible(anchor: Element): boolean {
  const row = anchor.closest('[role="treeitem"]') ?? anchor
  return row.getClientRects().length > 0
}

/**
 * Live ordered registry of rendered session rows.
 */
export class RowRegistry {
  private readonly anchors = new Map<string, AnchorRecord>()
  private readonly listeners = new Set<() => void>()
  private readonly isSwitchable: (sessionId: string) => boolean
  private readonly isVisible: (anchor: Element) => boolean
  private readonly compare: (left: Element, right: Element) => number
  private readonly observeMutations: boolean
  private readonly limit: number
  private observer: MutationObserver | null = null
  private observedRoot: Element | null = null
  private cached: RowSnapshot | null = null
  private dirty = true
  private built = 0

  constructor(options: RowRegistryOptions) {
    this.isSwitchable = options.isSwitchable
    this.isVisible = options.isVisible ?? isRowVisible
    this.compare = options.compare ?? documentOrder
    this.observeMutations = options.observeMutations ?? true
    this.limit = options.limit ?? MAX_SWITCH_SLOTS
  }

  /**
   * Register a row occupant's own anchor. The returned disposer removes only
   * this attachment, so a stale cleanup cannot remove a replacement anchor.
   *
   * @param sessionId - session shown by the row.
   * @param anchor - the trailing element rendered by this plugin.
   * @returns idempotent detach function.
   */
  attach(sessionId: string, anchor: Element): () => void {
    const token = Symbol(sessionId)
    this.anchors.set(sessionId, { anchor, token })
    this.syncObserver()
    this.invalidate()
    let attached = true
    return () => {
      if (!attached) return
      attached = false
      const current = this.anchors.get(sessionId)
      if (current?.token !== token) return
      this.anchors.delete(sessionId)
      this.syncObserver()
      this.invalidate()
    }
  }

  /** Invalidate cached order and notify subscribers (badges and configuration changes). */
  invalidate(): void {
    this.dirty = true
    for (const listener of [...this.listeners]) listener()
  }

  /** Subscribe to invalidation; compatible with React's useSyncExternalStore. */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Read the current ranking, rebuilding only after an invalidation.
   *
   * @returns cached immutable snapshot of ranks.
   */
  readonly getSnapshot = (): RowSnapshot => {
    if (this.cached !== null && !this.dirty) return this.cached
    const ranks = rankVisibleSessions(this.visibleInOrder(), this.isSwitchable, this.limit)
    this.built += 1
    this.cached = Object.freeze({
      version: this.built,
      ranks,
      slots: invertRanks(ranks),
    })
    this.dirty = false
    return this.cached
  }

  /**
   * Resolve a position against the live DOM right now.
   *
   * @param position - 1-based position pressed by the user.
   * @returns session id at that position, or undefined when the slot is empty.
   */
  resolve(position: number): string | undefined {
    if (!Number.isInteger(position) || position < 1 || position > this.limit) return undefined
    this.dirty = true
    return this.getSnapshot().slots[position]
  }

  /** Find a neighbor in live sidebar order, without the number-key limit or wrapping. */
  resolveAdjacent(sessionId: string, direction: -1 | 1): string | undefined {
    const ordered = this.visibleInOrder().filter(this.isSwitchable)
    const current = ordered.indexOf(sessionId)
    return current < 0 ? undefined : ordered[current + direction]
  }

  private visibleInOrder(): string[] {
    const mounted: { sessionId: string; anchor: Element }[] = []
    for (const [sessionId, { anchor }] of this.anchors) {
      if (anchor.isConnected === false || !this.isVisible(anchor)) continue
      mounted.push({ sessionId, anchor })
    }
    mounted.sort((left, right) => this.compare(left.anchor, right.anchor))
    return mounted.map(({ sessionId }) => sessionId)
  }

  /** Release observers, anchors and subscribers on plugin unload. */
  dispose(): void {
    this.observer?.disconnect()
    this.observer = null
    this.observedRoot = null
    this.anchors.clear()
    this.listeners.clear()
    this.cached = null
    this.dirty = true
  }

  private syncObserver(): void {
    if (!this.observeMutations || typeof MutationObserver === 'undefined') return
    let root: Element | null = null
    for (const { anchor } of this.anchors.values()) {
      if (anchor.isConnected === false) continue
      root = anchor.closest('[role="tree"]')
      if (root !== null) break
    }
    if (root === this.observedRoot) return
    this.observer?.disconnect()
    this.observer = null
    this.observedRoot = root
    if (root === null) return
    this.observer = new MutationObserver(() => {
      this.invalidate()
    })
    this.observer.observe(root, { childList: true, subtree: true })
  }
}

/** Codex-style keycap hint overlaid above the sidebar session row. */
import type { Shortcuts } from '@deepseek-ai/dsh-client-shortcuts/client'
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { fixedKeycapAt, keycapAt } from './keycaps.js'
import type { ModifierReveal } from './reveal.js'
import type { RowRegistry } from './row-registry.js'

/** Props supplied by the slot owner plus this plugin's shared browser state. */
export interface KeycapBadgeProps {
  /** Session this row shows; supplied by the workspace sidebar. */
  readonly sessionId: string
  /** Live registry of rows currently rendering a trailing occupant. */
  readonly registry: RowRegistry
  /** Host shortcuts service whose catalog owns the effective bindings. */
  readonly shortcuts: Shortcuts
  /** Tracks whether the primary platform modifier is currently held. */
  readonly reveal: ModifierReveal
}

/** Horizontal inset matching the host's session-row padding. */
const ROW_INSET = 8
/** Above the sidebar (z-index 30) but below hover cards, menus and modals (100+). */
const OVERLAY_Z_INDEX = 35

const HIDDEN_STYLE: CSSProperties = { display: 'none' }

const HINT_STYLE: CSSProperties = {
  position: 'fixed',
  zIndex: OVERLAY_Z_INDEX,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  height: '18px',
  minWidth: '24px',
  padding: '0 6px',
  borderRadius: '6px',
  backgroundColor: 'color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent)',
  color: 'var(--dsw-alias-label-secondary)',
  fontFamily: 'inherit',
  fontSize: '11px',
  fontWeight: 500,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: '18px',
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  userSelect: 'none',
  pointerEvents: 'none',
  visibility: 'hidden',
}

/** Use a layout effect in the browser so the host timestamp is hidden before paint. */
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Find the ancestors whose overflow clips the row (for example the sidebar scroller). */
function clippingAncestors(row: Element): HTMLElement[] {
  const clips: HTMLElement[] = []
  for (let node = row.parentElement; node !== null; node = node.parentElement) {
    const style = window.getComputedStyle(node)
    const clipsX = style.overflowX !== '' && style.overflowX !== 'visible'
    const clipsY = style.overflowY !== '' && style.overflowY !== 'visible'
    if (clipsX || clipsY) clips.push(node)
  }
  return clips
}

/** The host row's trailing region (the flex child of the treeitem containing the anchor). */
function trailingRegion(anchor: Element, row: Element): HTMLElement | null {
  let node: HTMLElement | null = anchor instanceof HTMLElement ? anchor : null
  while (node !== null && node.parentElement !== row) node = node.parentElement
  return node
}

/**
 * Position the floating hint over the right edge of its row. The hint lives in
 * a body-level layer, so it neither takes flex width from the title nor gets
 * hidden by the host's `.rowResting:hover { display: none }` rule.
 */
export function positionHintOverlay(
  overlay: HTMLElement,
  anchor: Element,
  clips: readonly HTMLElement[] = clippingAncestors(anchor),
): void {
  const row = anchor.closest('[role="treeitem"]')
  if (!(row instanceof HTMLElement)) {
    overlay.style.visibility = 'hidden'
    return
  }
  const rect = row.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) {
    overlay.style.visibility = 'hidden'
    return
  }
  let top = 0
  let bottom = window.innerHeight
  let left = 0
  let right = window.innerWidth
  for (const clip of clips) {
    const clipRect = clip.getBoundingClientRect()
    top = Math.max(top, clipRect.top)
    bottom = Math.min(bottom, clipRect.bottom)
    left = Math.max(left, clipRect.left)
    right = Math.min(right, clipRect.right)
  }
  const centerY = rect.top + rect.height / 2
  const centerX = rect.left + rect.width / 2
  if (centerY < top || centerY > bottom || centerX < left || centerX > right) {
    overlay.style.visibility = 'hidden'
    return
  }
  const nextTop = `${Math.round(rect.top + (rect.height - 18) / 2)}px`
  const nextRight = `${Math.round(window.innerWidth - rect.right + ROW_INSET)}px`
  if (overlay.style.top !== nextTop) overlay.style.top = nextTop
  if (overlay.style.right !== nextRight) overlay.style.right = nextRight
  if (overlay.style.visibility !== 'visible') overlay.style.visibility = 'visible'
}

/**
 * Render the effective keycap hint at this row's visible position while the
 * primary modifier is held.
 *
 * A hidden anchor stays mounted inside the host's trailing slot, even when
 * this row is not numbered or its binding is unusable: mounting is the
 * visibility signal that feeds the registry, so unmounting on "nothing to
 * show" would deadlock discovery. The visible hint itself is portaled into a
 * body-level fixed overlay so it never changes row layout or title truncation.
 *
 * While hints are visible the host's trailing region is made invisible (but
 * still laid out) so its timestamp does not show through the translucent pill.
 * That keeps the overlay background transparent, matching both the opaque
 * fullscreen sidebar and macOS windowed vibrancy. The original inline
 * visibility is restored as soon as the modifier is released.
 *
 * @param props - row identity and shared registry/service.
 * @returns a hidden anchor plus, while held, a floating overlay keycap.
 */
export function KeycapBadge({ sessionId, registry, shortcuts, reveal }: KeycapBadgeProps) {
  const anchor = useRef<HTMLSpanElement | null>(null)
  const hint = useRef<HTMLSpanElement | null>(null)
  const snapshot = useSyncExternalStore(registry.subscribe, registry.getSnapshot, registry.getSnapshot)
  const revealed = useSyncExternalStore(reveal.subscribe, reveal.getSnapshot, reveal.getServerSnapshot)

  useEffect(() => {
    const element = anchor.current
    if (element === null) return
    return registry.attach(sessionId, element)
  }, [registry, sessionId])

  const position = snapshot.ranks.get(sessionId)
  const status = shortcuts.config.getSnapshot().status
  const keycap =
    position === undefined
      ? null
      : (keycapAt(shortcuts.catalog.getSnapshot(), status, position) ??
        fixedKeycapAt(shortcuts.fixedCatalog?.getSnapshot() ?? [], status, position))

  const visible = keycap !== null && revealed

  useBrowserLayoutEffect(() => {
    if (!visible) return
    const anchorElement = anchor.current
    const hintElement = hint.current
    if (anchorElement === null || hintElement === null) return
    const row = anchorElement.closest('[role="treeitem"]')
    const clips = row === null ? [] : clippingAncestors(row)
    const region = row === null ? null : trailingRegion(anchorElement, row)
    const previousVisibility = region?.style.getPropertyValue('visibility') ?? null
    const previousPriority = region?.style.getPropertyPriority('visibility') ?? ''
    if (region !== null) region.style.setProperty('visibility', 'hidden')
    const update = (): void => {
      positionHintOverlay(hintElement, anchorElement, clips)
    }
    update()
    let frame: number | undefined
    if (typeof window.requestAnimationFrame === 'function') {
      const loop = (): void => {
        update()
        frame = window.requestAnimationFrame(loop)
      }
      frame = window.requestAnimationFrame(loop)
    }
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame)
      if (region !== null) {
        if (previousVisibility === null || previousVisibility === '') {
          region.style.removeProperty('visibility')
        } else {
          region.style.setProperty('visibility', previousVisibility, previousPriority)
        }
      }
    }
  }, [visible])

  return (
    <>
      <span ref={anchor} aria-hidden="true" style={HIDDEN_STYLE} />
      {visible && typeof document !== 'undefined'
        ? createPortal(
            <span ref={hint} aria-hidden="true" data-better-shortcut-hint={sessionId} style={HINT_STYLE}>
              {keycap}
            </span>,
            document.body,
          )
        : null}
    </>
  )
}

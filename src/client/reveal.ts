/**
 * Hold-to-reveal state for the row keycap hints.
 *
 * Hints stay hidden while the user works normally and appear only while the
 * platform primary modifier is held (Command on macOS, Control elsewhere).
 * This module only observes modifier keys; it never prevents default or
 * consumes input, so host shortcut dispatch remains the sole owner of actions.
 */
import type { ShortcutPlatform } from '@deepseek-ai/dsh-client-shortcuts/client'

/**
 * Observable "is the reveal modifier currently held?" state.
 *
 * `getSnapshot` is a client-only snapshot (false during server rendering);
 * badges read it through `useSyncExternalStore`.
 */
export class ModifierReveal {
  private active = false
  private readonly listeners = new Set<() => void>()
  private readonly property: 'metaKey' | 'ctrlKey'
  private readonly codes: ReadonlySet<string>
  private readonly keys: ReadonlySet<string>
  private readonly held = new Set<string>()
  /** Set when a non-modifier key arrives with the modifier already down (for example after an iframe regains focus). */
  private fallback = false
  private detach: (() => void) | null = null

  /** @param platform - receiving device platform from the host shortcuts service. */
  constructor(platform: ShortcutPlatform) {
    this.property = platform === 'macos' ? 'metaKey' : 'ctrlKey'
    this.codes = new Set(platform === 'macos' ? ['MetaLeft', 'MetaRight'] : ['ControlLeft', 'ControlRight'])
    this.keys = new Set(platform === 'macos' ? ['Meta', 'OS'] : ['Control'])
  }

  /** Subscribe to visibility changes; compatible with React's useSyncExternalStore. */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Current reveal state. */
  readonly getSnapshot = (): boolean => this.active

  /** Server snapshot: hints are not shown without a live keyboard. */
  readonly getServerSnapshot = (): boolean => false

  private update(next: boolean): void {
    if (next === this.active) return
    this.active = next
    for (const listener of [...this.listeners]) listener()
  }

  private reset(): void {
    this.held.clear()
    this.fallback = false
    this.update(false)
  }

  /**
   * Start observing modifier keys on a window.
   *
   * @param target - the product window (or a test double).
   * @returns disposer removing every listener and resetting to hidden.
   */
  attach(target: Window): () => void {
    this.detach?.()
    const sync = (): void => this.update(this.held.size > 0 || this.fallback)
    const clear = (): void => this.reset()
    const isPrimaryKey = (event: KeyboardEvent): boolean =>
      this.codes.has(event.code) || this.keys.has(event.key)
    const onKeyDown = (event: KeyboardEvent): void => {
      const isDown = event[this.property] === true
      if (!isDown) {
        // A key event that reports the primary modifier up also repairs state
        // left behind by a missed keyup (for example across a native view switch).
        clear()
        return
      }
      if (isPrimaryKey(event)) this.held.add(event.code || event.key)
      else this.fallback = true
      sync()
    }
    const onKeyUp = (event: KeyboardEvent): void => {
      if (event[this.property] !== true) {
        // Trust the reported modifier state rather than the physical code: the
        // keyup that arrives after Electron switches panels may have no code.
        clear()
        return
      }
      if (isPrimaryKey(event)) {
        const id = event.code || event.key
        if (!this.held.delete(id)) this.held.clear()
        this.fallback = false
      }
      sync()
    }
    const onPointer = (event: MouseEvent): void => {
      // Some native panel transitions move focus into another frame before the
      // modifier keyup, so the page never sees that keyup. Pointer activity in
      // this window still exposes the real modifier state and releases stale hints.
      if (this.active && event[this.property] !== true) clear()
    }
    const onBlur = (): void => clear()
    const onVisibility = (): void => {
      if (target.document?.visibilityState === 'hidden') clear()
    }
    target.addEventListener('keydown', onKeyDown, true)
    target.addEventListener('keyup', onKeyUp, true)
    target.addEventListener('pointerdown', onPointer, true)
    target.addEventListener('pointermove', onPointer, true)
    target.addEventListener('blur', onBlur)
    target.document?.addEventListener('visibilitychange', onVisibility)
    this.detach = () => {
      target.removeEventListener('keydown', onKeyDown, true)
      target.removeEventListener('keyup', onKeyUp, true)
      target.removeEventListener('pointerdown', onPointer, true)
      target.removeEventListener('pointermove', onPointer, true)
      target.removeEventListener('blur', onBlur)
      target.document?.removeEventListener('visibilitychange', onVisibility)
      this.detach = null
      clear()
    }
    return this.detach
  }
}

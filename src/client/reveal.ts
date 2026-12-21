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
  private readonly held = new Set<string>()
  /** Set when a non-modifier key arrives with the modifier already down (for example after an iframe regains focus). */
  private fallback = false
  private detach: (() => void) | null = null

  /** @param platform - receiving device platform from the host shortcuts service. */
  constructor(platform: ShortcutPlatform) {
    this.property = platform === 'macos' ? 'metaKey' : 'ctrlKey'
    this.codes = new Set(platform === 'macos' ? ['MetaLeft', 'MetaRight'] : ['ControlLeft', 'ControlRight'])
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

  /**
   * Start observing modifier keys on a window.
   *
   * @param target - the product window (or a test double).
   * @returns disposer removing every listener and resetting to hidden.
   */
  attach(target: Window): () => void {
    this.detach?.()
    const update = (next: boolean): void => {
      if (next === this.active) return
      this.active = next
      for (const listener of [...this.listeners]) listener()
    }
    const sync = (): void => update(this.held.size > 0 || this.fallback)
    const clear = (): void => {
      this.held.clear()
      this.fallback = false
      update(false)
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      const isModifier = this.codes.has(event.code)
      const isDown = event[this.property] === true
      if (isModifier && isDown) this.held.add(event.code)
      if (isDown && !isModifier) this.fallback = true
      sync()
    }
    const onKeyUp = (event: KeyboardEvent): void => {
      if (this.codes.has(event.code)) {
        this.held.delete(event.code)
        this.fallback = false
      } else if (event[this.property] !== true) {
        this.fallback = false
      }
      sync()
    }
    const onBlur = (): void => clear()
    const onVisibility = (): void => {
      if (target.document?.visibilityState === 'hidden') clear()
    }
    target.addEventListener('keydown', onKeyDown, true)
    target.addEventListener('keyup', onKeyUp, true)
    target.addEventListener('blur', onBlur)
    target.document?.addEventListener('visibilitychange', onVisibility)
    this.detach = () => {
      target.removeEventListener('keydown', onKeyDown, true)
      target.removeEventListener('keyup', onKeyUp, true)
      target.removeEventListener('blur', onBlur)
      target.document?.removeEventListener('visibilitychange', onVisibility)
      this.detach = null
      clear()
    }
    return this.detach
  }
}

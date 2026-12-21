/** Localized names and reasons contributed to the host locale service. */
export const NS = 'better-shortcut'

/** Built-in dictionaries; unsupported locales fall back through the host chain. */
export const LOCALE_DICTIONARIES = {
  zh: {
    'command.label': '切换到第 {n} 个可见对话',
    'blocked.modal': '对话框打开时不切换对话',
    'blocked.noTarget': '当前没有第 {n} 个可见对话',
  },
  en: {
    'command.label': 'Switch to visible conversation {n}',
    'blocked.modal': 'Conversation switching is unavailable while a dialog is open',
    'blocked.noTarget': 'No visible conversation at position {n}',
  },
} as const satisfies Record<string, Record<string, string>>

/** Message keys owned by this plugin. */
export type BetterShortcutMessage = keyof typeof LOCALE_DICTIONARIES.en

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Visible-conversation quick switch commands and blocked reasons. */
    'better-shortcut': BetterShortcutMessage
  }
}

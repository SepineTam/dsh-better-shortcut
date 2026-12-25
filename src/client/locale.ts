/** Localized names and reasons contributed to the host locale service. */
export const NS = 'better-shortcut'

/** Built-in dictionaries; unsupported locales fall back through the host chain. */
export const LOCALE_DICTIONARIES = {
  zh: {
    'export.error': '无法导出当前对话日志。请重试。',
    'export.label': '导出当前对话日志 (ZIP)',
    'find.label': '搜索当前对话',
    'find.previous': '上一个匹配',
    'find.next': '下一个匹配',
    'find.close': '关闭搜索',
    'find.other': '其他匹配',
    'find.current': '当前匹配',
    'find.loading': '正在加载对话历史',
    'find.partial': '历史加载未完成，显示已加载的匹配',
    'command.label': '切换到第 {n} 个可见对话',
    'blocked.modal': '对话框打开时不切换对话',
    'blocked.noTarget': '当前没有第 {n} 个可见对话',
  },
  en: {
    'export.error': 'Could not export the current conversation log. Please try again.',
    'export.label': 'Export current conversation log (ZIP)',
    'find.label': 'Find in conversation',
    'find.previous': 'Previous match',
    'find.next': 'Next match',
    'find.close': 'Close search',
    'find.other': 'Other matches',
    'find.current': 'Current match',
    'find.loading': 'Loading conversation history',
    'find.partial': 'History loading incomplete; showing loaded matches',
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

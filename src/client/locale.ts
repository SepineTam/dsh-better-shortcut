/** Localized names and reasons contributed to the host locale service. */
export const NS = 'better-shortcut'

/** Built-in dictionaries; unsupported locales fall back through the host chain. */
export const LOCALE_DICTIONARIES = {
  zh: {
    'settings.shortcuts': '快捷键',
    'settings.sessionSwitch': '按数字切换会话并显示编号提示',
    'settings.adjacentSessionSwitch': '用 ⌘↑ / ⌘↓ 切换相邻会话',
    'settings.conversationFind': '查找当前对话',
    'settings.conversationExport': '导出当前对话日志',
    'settings.inputBehavior': '输入行为',
    'settings.typeToFocus': '在对话区打字时自动回到输入框',
    'settings.loading': '正在读取设置…',
    'settings.unavailable': '暂时无法读取设置，请重新打开插件页面。',
    'settings.readOnly': '当前配置只读。',
    'settings.failed': '未能确认保存结果，请重新打开插件页面核对。',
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
    'command.previous': '切换到上一个会话',
    'command.next': '切换到下一个会话',
    'blocked.modal': '对话框打开时不切换对话',
    'blocked.noTarget': '当前没有第 {n} 个可见对话',
  },
  en: {
    'settings.shortcuts': 'Shortcuts',
    'settings.sessionSwitch': 'Switch conversations by number and show key hints',
    'settings.adjacentSessionSwitch': 'Switch adjacent conversations with ⌘↑ / ⌘↓',
    'settings.conversationFind': 'Find in conversation',
    'settings.conversationExport': 'Export conversation log',
    'settings.inputBehavior': 'Typing',
    'settings.typeToFocus': 'Focus the message box when typing in the conversation',
    'settings.loading': 'Loading settings…',
    'settings.unavailable': 'Settings unavailable. Reopen the plugin page.',
    'settings.readOnly': 'This profile is read-only.',
    'settings.failed': 'Save unconfirmed. Reopen the plugin page to check the setting.',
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
    'command.previous': 'Switch to previous conversation',
    'command.next': 'Switch to next conversation',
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

# 平台支持

默认切换键为平台主修饰键与数字 1–9 的组合。具体行为同时取决于运行环境和操作系统。

| 运行环境 | 显示提示 | 默认切换 | 自定义 |
| --- | --- | --- | --- |
| macOS Desktop | Command | Command + 1–9 | 固定键位 |
| Windows Desktop | Control | Ctrl + 1–9 | 固定键位 |
| Linux Desktop | Control | Ctrl + 1–9 | 由宿主快捷键目录管理 |
| Web 浏览器 | macOS 为 Command，其他平台为 Control | 无 | 宿主允许时可设置 |

macOS 和 Windows Desktop 使用固定快捷键，避免原生键盘拦截导致提示无法隐藏。1.0.3 的固定键位处理器同时支持主键盘数字 1–9 与数字小键盘 1–9。

Linux Desktop 使用宿主普通快捷键命令，默认绑定主键盘数字；不能据此推断 Linux 或 Web 也支持小键盘等价操作。

在 Web 中，浏览器通常保留主修饰键加数字用于切换标签页，因此插件不提供 Web 默认键位。如果当前 DSH 版本允许编辑这些命令，可设置宿主接受且不冲突的组合键。按住主修饰键查看实际键位提示，再按设置的组合键。未绑定或不可用的命令不会显示提示。

版本要求和行为见[快速开始](../quick-start.md)及[快捷键参考](../reference/shortcuts.md)。

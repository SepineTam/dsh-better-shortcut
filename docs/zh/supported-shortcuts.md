# 支持的快捷键

| 操作 | macOS Desktop | Windows Desktop | Linux Desktop | Web | 生效条件 |
| --- | --- | --- | --- | --- | --- |
| 显示提示 | 按住 Command | 按住 Ctrl | 按住 Ctrl | 按住平台主修饰键 | 符合条件的会话且有可用绑定 |
| 切换到编号 1–9 的会话 | Command + 1–9 | Ctrl + 1–9 | Ctrl + 1–9 | 无默认键位 | 存在目标编号且无对话框 |
| 导出当前对话日志 | Command + S | Ctrl + S | Ctrl + S | 不接管浏览器保存 | 当前有非空对话，且 DSH 提供「下载 Session 日志」 |
| 隐藏提示 | 松开 Command | 松开 Ctrl | 松开 Ctrl | 松开主修饰键 | 提示已显示 |

macOS 和 Windows Desktop 中，主键盘数字与数字小键盘数字代表同一个切换动作。Linux 使用宿主普通快捷键绑定，不能据此推断小键盘等价。

导出快捷键直接启动 DSH 内置的 ZIP 下载，不弹出 DSH 的下载进度或成功提示。系统保存窗口不变；如果下载未能启动，则会提示错误。会话标题栏菜单中的「下载 Session 日志」行为不变。

以上为默认键位，而非 DSH 所有操作的新增绑定。编号 0 未分配；本插件不新增创建会话、归档或关闭标签页的快捷键。

编号规则见[会话切换](guide/command-number.md)，配置差异见[平台支持](guide/platforms.md)。

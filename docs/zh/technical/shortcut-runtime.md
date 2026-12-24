# 快捷键运行时

## 两种注册路径

macOS/Windows Desktop 注册固定快捷键目录项，并直接观察固定输入。这样可避免 Electron 原生组合键拦截导致修饰键 keyup 遗失（1.0.2 修复）。处理器只接受干净的 keydown：恰好按下平台主修饰键，物理键码为 `Digit1`–`Digit9` 或 `Numpad1`–`Numpad9`（小键盘支持于 1.0.3 加入）。

其他运行环境注册普通命令，生效区域为 `page` 和 `editable`，不允许模态对话框，默认键位仅提供给 Desktop。Web 有意不提供默认绑定。对话框打开或目标位置不存在时，解析器返回本地化阻止原因。命令 ID 使用 `better-shortcut.switch.slot-N`，因为原生桥接层要求每个点分隔的字段以字母开头。

## 解析并打开目标

1. 拒绝不允许切换的上下文，包括模态对话框。
2. 基于最新注册表快照解析目标位置。
3. 没有目标时不导航。
4. 如果当前会话占有 `mainView` 且无其他全局主面板覆盖它，跳过重复导航。
5. 否则调用 `ctx.uiWorkspace.openSession(target)`。

固定输入路径在检查对话框和目标前消费已识别的组合键；普通命令遵循宿主的 handled/blocked 接口约定。

## 修饰键状态与实际键位

`ModifierReveal` 观察 keydown、keyup、pointerdown/move、blur 和 visibilitychange。它记录已按下的主修饰键，并为已处于修饰键按下状态的输入提供 fallback。它不消费键盘输入。报告修饰键已松开的鼠标事件可以修复遗漏的 keyup。

`keycapAt` 读取已经就绪的普通快捷键目录，缺失、冲突、无效或未绑定条目返回 null；`fixedKeycapAt` 读取固定快捷键目录。只有存在编号、可用键位且修饰键处于按下状态时才显示提示。

面向用户的边界行为见[快捷键参考](../reference/shortcuts.md)。

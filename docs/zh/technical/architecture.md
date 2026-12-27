# 架构总览

DSH Better Shortcut 是一个 Cordis 插件包。`cordis.patch.yml` 注册一个插件条目，`src/index.ts` 声明两组可实时修改的设置。`shortcuts` 管理快捷键，`inputBehavior` 管理输入行为。默认值见 `src/config.ts`。功能在 DSH Web 和 Desktop 内嵌的客户端运行，无需调用模型。

| 模块 | 职责 |
| --- | --- |
| `src/client/index.tsx` | 注册本地化、快捷键、侧栏插槽与订阅，调用宿主导航服务 |
| `settings/SettingsPanel.tsx` | 展示两组设置，按字段保存 |
| `type-to-focus.ts` | 判断输入位置，恢复当前草稿的光标 |
| `row-registry.ts` | 维护已挂载的会话行锚点，实时解析侧栏位置 |
| `numbering.ts` | 纯编号逻辑和位置反查 |
| `keycaps.ts` | 稳定命令 ID、默认绑定、有效键位文本 |
| `reveal.ts` | 跟踪平台主修饰键状态 |
| `KeycapBadge.tsx` | 挂载锚点、绘制提示 |
| `locale.ts` | 中英文命令名称与阻止原因 |

客户端通过 `configForms` 订阅当前配置，每个功能有独立的注册和清理过程。`plugins.bundle.config` 在插件详情页显示设置。每次只保存改动的字段，保存时检查版本，避免覆盖其他窗口的修改。

打字回焦通过主对话区的会话 ID 获取当前会话的输入框，在浏览器处理文字前调用 `focus()`。首键输入和组字由编辑器原生处理。

提示组件向注册表注册锚点，会话与工作区快照用于过滤会话行。快捷键解析与提示共用一份位置映射。导航调用 `uiWorkspace.openSession`，而非模拟点击侧栏。

卸载时通过 effect 清除注册和观察器；会话行解绑使用 token 检查，防止过时的清理函数删掉新的锚点。

继续阅读[可见性探测与编号](visibility-and-numbering.md)和[快捷键运行时](shortcut-runtime.md)。

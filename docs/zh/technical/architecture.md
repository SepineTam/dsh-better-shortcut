# 架构总览

DSH Better Shortcut 是一个 Cordis bundle。`src/index.ts` 为宿主入口，导出名称和空的 `apply`；`cordis.patch.yml` 将 bundle 插入宿主。功能运行于 DSH 的 Web 客户端（包括 Desktop 中嵌入的客户端），切换会话无需调用模型或独立服务器。

| 模块 | 职责 |
| --- | --- |
| `src/client/index.tsx` | 注册本地化、快捷键、侧栏插槽与订阅，调用宿主导航服务 |
| `row-registry.ts` | 维护已挂载的会话行锚点，实时解析侧栏位置 |
| `numbering.ts` | 纯编号逻辑和位置反查 |
| `keycaps.ts` | 稳定命令 ID、默认绑定、有效键位文本 |
| `reveal.ts` | 跟踪平台主修饰键状态 |
| `KeycapBadge.tsx` | 挂载锚点、绘制提示 |
| `locale.ts` | 中英文命令名称与阻止原因 |

客户端声明 `layout`、`locale`、`shortcuts`、`slots`、`sessions`、`workspaces` 和 `uiWorkspace` 七项 DSH 服务。`sidebar.session.row.trailing` 插槽为每个已渲染会话行提供一个提示组件，组件与 session ID 关联。

提示组件向注册表注册锚点，会话与工作区快照用于过滤会话行。快捷键解析与提示共用一份位置映射。导航调用 `uiWorkspace.openSession`，而非模拟点击侧栏。

卸载时通过 effect 清除注册和观察器；会话行解绑使用 token 检查，防止过时的清理函数删掉新的锚点。

继续阅读[可见性探测与编号](visibility-and-numbering.md)和[快捷键运行时](shortcut-runtime.md)。

# 构建与发布

## 构建插件

克隆仓库，使用满足 [package.json](https://github.com/SepineTam/dsh-better-shortcut/blob/main/package.json) 中 `engines.node` 要求的 Node.js 版本，然后执行：

```sh
npm ci
npm run typecheck
npm run build
npm pack --dry-run
```

`npm run build` 会清理 `dist/`，执行 TypeScript 编译，再由 esbuild 将浏览器入口打包成 `dist/client.bundle.js`。客户端面向 ES2022，封装为 DSH 模块加载器支持的格式；React/React DOM 由宿主提供。开发分支的 npm 包包含编译输出、`cordis.patch.yml` 和 `icon.svg`。

`npm run dev` 监控 `src/` 并重新构建产物，但不会自动在 DSH 中安装或重载插件。每次构建后使用兼容版本的 DSH 验证，发布前测试会话切换、松开修饰键、macOS/Windows 的小键盘、分组折叠及其他面板返回会话等行为。

## 发布

Release 工作流在推送至 `main` 时运行 Release Please。创建 release 后，发布任务按照 [Release 工作流](https://github.com/SepineTam/dsh-better-shortcut/blob/main/.github/workflows/release-please.yml) 配置的 Node 版本安装依赖并执行 `npm publish --provenance`，prepack 脚本重新构建 npm 包。仅合并文档并不代表发布新的插件版本。已发布变更见[变更日志](https://github.com/SepineTam/dsh-better-shortcut/blob/main/CHANGELOG.md)。

## 文档

文档使用 MkDocs Material 和基于文件夹的 i18n 插件。每篇页面在 `docs/en/` 和 `docs/zh/` 中具有相同相对路径；英文定义导航，中文导航名称在 `nav_translations` 中维护。

尚未安装 [uv](https://docs.astral.sh/uv/) 的开发者，先安装 uv。从仓库根目录直接启动文档服务，不必手动创建项目虚拟环境：

```sh
uv run --no-project --with-requirements docs/requirements.txt mkdocs serve
```

打开终端显示的本地地址（通常是 `http://127.0.0.1:8000/`），使用网站的语言选择器检查中英文。按 Ctrl+C 可以停止服务。本地修改文档后，浏览器会重新加载。

!!! warning "macOS：缺少 Cairo 动态库"
    如果终端报错提到 `cairosvg` 或找不到 `libcairo.2.dylib`，通过 Homebrew 安装一次系统图形库：

    ```sh
    brew install cairo
    DYLD_FALLBACK_LIBRARY_PATH="$(brew --prefix)/lib" uv run --no-project --with-requirements docs/requirements.txt mkdocs serve
    ```

    Cairo 用于渲染社交分享预览图；uv 安装 Python 包本身不会安装 macOS 系统动态库。见 [MkDocs Material 图像处理依赖说明](https://squidfunk.github.io/mkdocs-material/plugins/requirements/image-processing/)。

提交文档 PR 之前运行严格构建（macOS 如需要，使用上面的 Cairo 环境变量前缀）：

```sh
uv run --no-project --with-requirements docs/requirements.txt mkdocs build --strict
```

检查两种语言、内部链接和截图，并一并提交。GitHub Pages 部署配置在推送至 `main` 后执行；文档 PR 本身不会立即上线。

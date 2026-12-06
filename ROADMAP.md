# md2ppt ROADMAP

> 本项目进度快照源；同一事项只留一个当前状态，历史「下一步」不构成授权。

## 当前阶段

阶段 2--3 核心编译管线、内置主题、演示运行时与 CLI 构建已落地并完成端到端编译预览

## 进行中

- 无

## 待办

- 按需补充更多风格主题（`keynote-slate`、`academic-clean`、`forest-ink`）与 `dev` 热预览交互单测

## 阻塞与待确认

- 无

## 最近完成

- 2026-12-05 14:31：从注册表实时导出 `docs/guides/theme-and-layout-spec.md`，更新 `sources/README.md` 风格指引，完成通用源稿 `sources/template-showcase.md` 套用 `cosmos-course` 主题编译并修复引用块下间距与金句页眉标字号泛化细节。
- 2026-12-05 14:12：像素级复刻《张哥 AI 第一课 - 01 节》为内置主题 `cosmos-course`（含深空星环 8.4KB 内联 WebP 背景、#38f9d7 -> #53c1ee 极光渐变标题与右下角等宽页码），新增 `toc` 与 `steps` 版式（内置版式扩展至 10 套），产出 14 页全语法复刻模板 `sources/cosmos-course-showcase.md` 并完成逐页截图视觉比对验收。
- 2026-12-05 13:42：将本版好评视觉风格正式命名为 `swiss-editorial`（瑞士极简杂志风）并独立存入 `packages/themes/src/themes/swiss-editorial.ts`，注册至内置主题库。
- 2026-12-05 13:34：实现 `@md2ppt/core` 四阶段编译管线、`@md2ppt/runtime` 演示控制器、`@md2ppt/themes`（8 套版式 + 3 套主题）及 `md2ppt` CLI，完成 `sources/template-showcase.md` 编译为离线单文件 `dist/template-showcase.html` 并完成浏览器视觉验收。
- 2026-12-05 13:24：新增 `sources/` Markdown 源稿目录、全语法验证模板 `sources/template-showcase.md` 及配套本地 SVG 测试图 `sources/assets/pipeline-sample.svg`。
- 2026-12-05 13:14：建立 `workflows/` 项目专属工作流目录（`README.md` 与 3 个阶段流程），并同步更新 `AGENTS.md` 入口导航。
- 2026-12-05 13:10：完成项目初始化（Git main 分支、`.gitignore`、`AGENTS.md`、`README.md`、`ROADMAP.md`、npm workspaces Monorepo 骨架与 `tsup`/`vitest` 基础配置）。

## 最近验证

- 2026-12-05 14:31：重编 `@md2ppt/themes` 后以 `--strict` 编译 `dist/template-showcase-cosmos.html`（11 页零告警）与 `dist/cosmos-course-showcase.html`（14 页零告警），完成 8 页无头 Chrome 截图泛化验收，且 `vitest run` 3/3 通过。
- 2026-12-05 14:12：全量执行 `npm run build`、`npm run typecheck`、`npm test`（3/3 通过）与 `node packages/cli/dist/index.js build sources/cosmos-course-showcase.md -o dist/cosmos-course-showcase.html --strict`（14 页零告警）；通过无头 Chrome 截取 12 页渲染画面并与原 PDF 逐页比对，修复并二次截图验收了高亮双栏卡表格、GFM 竖线转义、Mermaid 节点间距与 HUD 防遮挡定位。
- 2026-12-05 13:34：执行 `npm run build`、`npm test`（3/3 通过）与 `node packages/cli/dist/index.js build sources/template-showcase.md -o dist/template-showcase.html --strict`（11 页零告警编译成功），并通过无头 Edge 截图验收封面、网格与 Mermaid 流程图页面渲染。
- 2026-12-05 13:10：执行 `npm run build`、`npm run typecheck`、`npm test`，4 个 workspace 包（`@md2ppt/core`、`@md2ppt/runtime`、`@md2ppt/themes`、`md2ppt`）均构建与类型检查通过，Vitest 1 个基础测试通过；占位符检查与 `git diff --check` 无异常（注：当前为阶段 1 骨架，尚未实现业务编译逻辑）。

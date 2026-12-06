# md2ppt 项目规范

## 项目定位与核心功能

`md2ppt` 是面向技术写作与 AI 工作流的确定性 Markdown-to-HTML PPT 编译器，基于 TypeScript + npm workspaces Monorepo 构建。

- 同构四阶段编译管线：Markdown 分页 -> Slide AST 解析 -> 版式/主题渲染 -> 单文件 HTML 组装
- 「版式（Layout）」与「主题（Theme）」双轴解耦插件体系，支持离线单文件输出与本地 SSE 热预览

## 核心目录结构

```text
md2ppt/
├── packages/
│   ├── core/        # @md2ppt/core：纯同构编译核心与 AST 定义
│   ├── runtime/     # @md2ppt/runtime：零框架浏览器演示控制器
│   ├── themes/      # @md2ppt/themes：内置版式库与主题库
│   └── cli/         # md2ppt：CLI 入口、资源内联与 Dev 热预览服务
├── docs/            # 现行产品与架构文档
├── sources/         # Markdown 源稿目录（含全语法验证模板 template-showcase.md）
└── workflows/       # 项目专属 AI 制稿与交付工作流（总入口：workflows/README.md）
```

## 核心工作流

```text
[1] 大纲与源稿生成（结构规划 + 确认 + .md 编写）  ->  workflows/01-outline-and-draft.md
 |
 v
[2] 编译与严格质检（build --strict + dev 预览）   ->  workflows/02-compile-and-lint.md
 |
 v
[3] 视觉验收与精修（截图核对 + 溢出检查 + 定稿）  ->  workflows/03-visual-review-and-polish.md
```

## 文档入口

- 项目说明与使用手册：`README.md`
- 当前进度与验证快照：`ROADMAP.md`
- 产品与架构设计方案：`docs/architecture/product-architecture.md`
- AI 制稿与交付工作流：`workflows/README.md`

## 约定与注意事项

- 工具与风格：统一使用 `npm` workspaces（`packages/*`）、严格 TypeScript（ESM）与 `vitest` 单测。
- 模块隔离边界：`@md2ppt/core` 严禁引入任何 `node:*` 宿主 API（如 `node:fs`、`node:path`、`node:http`），文件读写与资源内联必须通过宿主注入的回调完成。
- 运行时约束：`@md2ppt/runtime` 保持零外部框架依赖，独立构建为可内联的 IIFE 字符串产物。
- 单一真相源：所有版式与主题元数据统一在插件注册表中声明，`md2ppt spec` 直接从中生成规范文档。

## 项目红线

- 禁止在 `@md2ppt/core` 中耦合大模型 API 调用或系统文件系统操作。
- 禁止在默认构建产物中无条件打包 Mermaid 等重型脚本，必须按 `hasMermaid` 标记按需注入。

## 常用命令与验证

安装依赖与全量构建：

```bash
npm install
npm run build
```

日常局部改动（单包定向快验）：

```bash
npm run test --workspace=@md2ppt/core
```

跨模块核心改动或发布前（全量校验）：

```bash
npm run typecheck
npm run build
npm test
```

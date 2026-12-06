# 阶段 2：编译与严格质检

> 目标：将 `.md` 源稿编译为离线单文件 HTML，并通过 `--strict` 诊断校验消除所有结构与资源隐患。

## 1. 严格编译检查

执行严格模式编译：

```bash
md2ppt build <input.md> -o dist/<output>.html --strict
```

在 `--strict` 模式下，任何 `Diagnostic` 告警都会返回非零退出码，禁止带病跳过。

## 2. 常见诊断码与修复方式

- **`UNKNOWN_LAYOUT`**：单页声明的 `layout` 不在已注册清单中。核对 `md2ppt themes` 或 `md2ppt spec` 中的版式名并修正拼写。
- **`MISSING_SLOT`**：目标版式要求特定插槽（如 `two-cols` 需要 `:::left` 与 `:::right`），但页面中缺失。补齐对应 `:::<slot>` 围栏块，或改用 `default` 版式。
- **`ASSET_NOT_FOUND`**：Markdown 中引用的本地图片路径不存在或越出允许目录。修正相对路径或补齐图片文件。
- **`SLIDE_OVERFLOW_RISK`**：单页字数、列表条数或代码行数超出版式安全阈值。将该页拆分为两页，或精简文案并移入 `:::notes` 演讲者备注。

## 3. 本地实时热预览

若需边改边看，启动 `dev` 服务：

```bash
md2ppt dev <input.md> -p 4173 --open
```

- 修改 `.md` 文本、本地图片或自定义主题 CSS 后，浏览器会保留当前 `#页码` 自动刷新。
- 若出现语法错误，页面顶部会弹出诊断浮层，按提示定位 `sourceLine` 行号修复即可。

## 4. 出口标准

- `md2ppt build <input.md> --strict` 退出码为 `0`，无 `warning` 或 `error`。
- 生成的单文件 HTML 可独立存在，不依赖本地未内联图片路径。

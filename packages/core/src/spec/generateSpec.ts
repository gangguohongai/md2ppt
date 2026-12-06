import type { LayoutPlugin, ThemePlugin } from '../ast/types.js';

export function generateSpecMarkdown(
  layouts: LayoutPlugin[],
  themes: ThemePlugin[],
): string {
  const layoutRows = layouts
    .map((l) => {
      const slotList = l.slots
        .map((s) => `\`${s.name}\`${s.required ? '（必需）' : ''}`)
        .join('、');
      return `### \`${l.name}\`\n\n- **说明**：${l.description}\n- **插槽**：${slotList || '`body`'}\n- **AI 使用建议**：${l.aiHint}\n`;
    })
    .join('\n');

  const themeRows = themes
    .map(
      (t) =>
        `### \`${t.name}\`\n\n- **说明**：${t.description}\n- **代码高亮**：\`${t.shikiTheme}\`\n- **AI 使用建议**：${t.aiHint}\n`,
    )
    .join('\n');

  return `# md2ppt 实时写作规范（由注册表自动导出）

## 1. 语法速查

- 顶部 YAML Frontmatter 配置 \`title\`、\`author\`、\`theme\`、\`aspectRatio\`（\`16:9\` | \`4:3\`）、\`transition\`（\`none\` | \`fade\` | \`slide\`）、\`paginate\`、\`footer\`。
- 使用独占一行的 \`---\` 分页。
- 每页首行可用 \`<!-- layout: two-cols -->\` 声明版式。
- 使用 \`:::<slot>\` ... \`:::\` 声明命名插槽，演讲者备注使用 \`:::notes\`。

## 2. 可用版式（Layouts）

${layoutRows}
## 3. 可用主题（Themes）

${themeRows}`;
}

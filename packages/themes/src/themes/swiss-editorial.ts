import type { ThemePlugin } from '@md2ppt/core';

const SANS_STACK =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", system-ui, -apple-system, sans-serif';
const MONO_STACK =
  '"JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, monospace';

/**
 * 瑞士极简杂志风（Swiss Editorial）
 * 暖纸白画布 + 深炭墨文字 + 单一克制钴蓝点缀 + 宽裕四周留白
 */
export const swissEditorialTheme: ThemePlugin = {
  name: 'swiss-editorial',
  description:
    '瑞士极简杂志浅色风格：暖纸白画布、深炭墨层级、单一克制钴蓝点缀与高留白呼吸感。',
  aiHint:
    '适合产品发布、技术架构分享、方法论沉淀与需要强秩序感和留白呼吸感的高级汇报。',
  shikiTheme: 'github-light',
  mermaidTheme: 'neutral',
  tokens: {
    'bg-canvas': '#141413',
    'bg-slide': '#FBFBFA',
    'bg-surface': '#F4F4F1',
    'text-primary': '#18181B',
    'text-secondary': '#4B4B52',
    'text-muted': '#8C8C94',
    accent: '#2563EB',
    'accent-soft': 'rgba(37, 99, 235, 0.06)',
    border: '#E5E5E0',
    'font-display': SANS_STACK,
    'font-body': SANS_STACK,
    'font-mono': MONO_STACK,
    'radius-sm': '6px',
    'radius-md': '12px',
    'slide-padding': '64px 80px',
  },
  css: `
.ppt-layout-cover,
.ppt-layout-section {
  background: radial-gradient(circle at 92% 12%, rgba(37, 99, 235, 0.05), transparent 45%), var(--ppt-bg-slide);
}
`,
};

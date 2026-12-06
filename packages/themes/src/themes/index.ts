import type { ThemePlugin } from '@md2ppt/core';
import { swissEditorialTheme } from './swiss-editorial.js';
import { cosmosCourseTheme } from './cosmos-course.js';

const SANS_STACK =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", system-ui, -apple-system, sans-serif';
const SERIF_STACK =
  '"Songti SC", "Noto Serif SC", "Source Han Serif CN", Georgia, "Times New Roman", serif';
const MONO_STACK =
  '"JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, monospace';

export const minimalLightTheme: ThemePlugin = {
  name: 'minimal-light',
  description: '瑞士极简杂志浅色主题：暖纸白画布、克制钴蓝点缀、高留白呼吸感。',
  aiHint: '默认首选主题，适合产品评审、技术架构分享与正式商务汇报。',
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

export const cyberDarkTheme: ThemePlugin = {
  name: 'cyber-dark',
  description: '暗黑科技感主题：深炭黑画布、克制青蓝高亮与暗色代码高亮。',
  aiHint: '适合开发者大会、工程架构分享、夜间演示与硬核技术主题。',
  shikiTheme: 'github-dark',
  mermaidTheme: 'dark',
  tokens: {
    'bg-canvas': '#05070B',
    'bg-slide': '#0B0F17',
    'bg-surface': '#131A26',
    'text-primary': '#F3F4F6',
    'text-secondary': '#CBD5E1',
    'text-muted': '#64748B',
    accent: '#38BDF8',
    'accent-soft': 'rgba(56, 189, 248, 0.1)',
    border: 'rgba(148, 163, 184, 0.16)',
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
  background: radial-gradient(circle at 88% 16%, rgba(56, 189, 248, 0.12), transparent 48%), var(--ppt-bg-slide);
}
`,
};

export const editorialWarmTheme: ThemePlugin = {
  name: 'editorial-warm',
  description: '温暖杂志风主题：米白纸感、衬线大标题与克制赤陶点缀。',
  aiHint: '适合自媒体内容、观点演讲、年度复盘与人文向产品叙事。',
  shikiTheme: 'github-light',
  mermaidTheme: 'base',
  tokens: {
    'bg-canvas': '#1A1815',
    'bg-slide': '#F7F3EC',
    'bg-surface': '#EFE9DF',
    'text-primary': '#1F1C18',
    'text-secondary': '#534D45',
    'text-muted': '#8D8478',
    accent: '#B45309',
    'accent-soft': 'rgba(180, 83, 9, 0.08)',
    border: '#E2D9CB',
    'font-display': SERIF_STACK,
    'font-body': SANS_STACK,
    'font-mono': MONO_STACK,
    'radius-sm': '4px',
    'radius-md': '10px',
    'slide-padding': '64px 80px',
  },
};

export { swissEditorialTheme, cosmosCourseTheme };

export const builtinThemes: ThemePlugin[] = [
  cosmosCourseTheme,
  swissEditorialTheme,
  minimalLightTheme,
  cyberDarkTheme,
  editorialWarmTheme,
];

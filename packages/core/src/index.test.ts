import { describe, expect, it } from 'vitest';
import {
  compileMarkdown,
  splitMarkdownSlides,
  type LayoutPlugin,
  type ThemePlugin,
} from './index.js';

const testLayout: LayoutPlugin = {
  name: 'default',
  description: 'default',
  aiHint: 'default',
  slots: [{ name: 'body', required: true, description: 'body' }],
  css: '.ppt-test { color: var(--ppt-text-primary); }',
  render: (_slide, ctx) => ctx.getSlot('body')?.html ?? '',
};

const testTheme: ThemePlugin = {
  name: 'minimal-light',
  description: 'light',
  aiHint: 'light',
  shikiTheme: 'github-light',
  tokens: {
    'bg-canvas': '#111',
    'bg-slide': '#fff',
    'bg-surface': '#f4f4f5',
    'text-primary': '#18181b',
    'text-secondary': '#52525b',
    'text-muted': '#a1a1aa',
    accent: '#2563eb',
    'accent-soft': 'rgba(37,99,235,0.08)',
    border: '#e4e4e7',
    'font-display': 'sans-serif',
    'font-body': 'sans-serif',
    'font-mono': 'monospace',
    'radius-sm': '4px',
    'radius-md': '8px',
    'slide-padding': '64px',
  },
};

describe('@md2ppt/core', () => {
  it('ignores --- inside fenced code blocks when splitting slides', () => {
    const md = `---
title: "Demo"
---

# Slide 1

\`\`\`yaml
---
foo: bar
---
\`\`\`

---

# Slide 2
`;
    const res = splitMarkdownSlides(md);
    expect(res.meta.title).toBe('Demo');
    expect(res.chunks).toHaveLength(2);
    expect(res.chunks[0]?.rawContent).toContain('foo: bar');
  });

  it('compiles markdown to single-file HTML and omits mermaid when unused', async () => {
    const md = `---
title: "Hello"
---

<!-- layout: unknown-layout -->

## Title

- Item A
`;
    const result = await compileMarkdown(md, {
      layouts: [testLayout],
      themes: [testTheme],
      runtimeBundle: { js: 'console.log("ok");', css: 'body{}' },
      mermaidScript: 'window.mermaid={};',
    });

    expect(result.ast.slides).toHaveLength(1);
    expect(result.diagnostics.some((d) => d.code === 'UNKNOWN_LAYOUT')).toBe(
      true,
    );
    expect(result.html).toContain('<!DOCTYPE html>');
    expect(result.html).not.toContain('window.mermaid={};');
  });

  it('injects mermaid script only when hasMermaid is true', async () => {
    const md = `
## Diagram

\`\`\`mermaid
graph TD
  A --> B
\`\`\`
`;
    const result = await compileMarkdown(md, {
      layouts: [testLayout],
      themes: [testTheme],
      runtimeBundle: { js: '', css: '' },
      mermaidScript: '/*MERMAID_MARKER*/',
    });

    expect(result.ast.slides[0]?.hasMermaid).toBe(true);
    expect(result.html).toContain('/*MERMAID_MARKER*/');
  });
});

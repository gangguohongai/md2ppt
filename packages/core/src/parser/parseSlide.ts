import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import type {
  AssetRef,
  AssetResolver,
  Diagnostic,
  SlideNode,
  SlideSlot,
} from '../ast/types.js';
import type { RawSlideChunk } from '../splitter/splitSlides.js';
import { highlightCode } from '../highlight/shiki.js';

interface ExtractedSlots {
  slots: Array<{ name: string; rawMarkdown: string }>;
  notes?: string;
}

function extractSlotBlocks(rawContent: string): ExtractedSlots {
  const lines = rawContent.split(/\r?\n/);
  const slots: Array<{ name: string; rawMarkdown: string }> = [];
  const bodyLines: string[] = [];
  const noteParts: string[] = [];

  let activeFence: { char: string; len: number } | null = null;
  let activeSlot: { name: string; lines: string[] } | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    if (activeFence) {
      const closeFenceMatch = /^(`{3,}|~{3,})\s*$/.exec(trimmed);
      if (
        closeFenceMatch &&
        closeFenceMatch[1] &&
        closeFenceMatch[1][0] === activeFence.char &&
        closeFenceMatch[1].length >= activeFence.len
      ) {
        activeFence = null;
      }
      if (activeSlot) {
        activeSlot.lines.push(line);
      } else {
        bodyLines.push(line);
      }
      continue;
    }

    const openFenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (openFenceMatch && openFenceMatch[1]) {
      activeFence = {
        char: openFenceMatch[1][0]!,
        len: openFenceMatch[1].length,
      };
      if (activeSlot) {
        activeSlot.lines.push(line);
      } else {
        bodyLines.push(line);
      }
      continue;
    }

    if (activeSlot) {
      if (trimmed === ':::') {
        const content = activeSlot.lines.join('\n').trim();
        if (activeSlot.name === 'notes') {
          if (content) noteParts.push(content);
        } else {
          slots.push({ name: activeSlot.name, rawMarkdown: content });
        }
        activeSlot = null;
      } else {
        activeSlot.lines.push(line);
      }
      continue;
    }

    const slotOpenMatch = /^:::([a-zA-Z0-9_-]+)\s*$/.exec(trimmed);
    if (slotOpenMatch && slotOpenMatch[1]) {
      activeSlot = { name: slotOpenMatch[1].toLowerCase(), lines: [] };
      continue;
    }

    bodyLines.push(line);
  }

  // Handle unclosed slot gracefully
  if (activeSlot) {
    const content = activeSlot.lines.join('\n').trim();
    if (activeSlot.name === 'notes') {
      if (content) noteParts.push(content);
    } else {
      slots.push({ name: activeSlot.name, rawMarkdown: content });
    }
  }

  const bodyMarkdown = bodyLines.join('\n').trim();
  if (bodyMarkdown) {
    slots.unshift({ name: 'body', rawMarkdown: bodyMarkdown });
  }

  return {
    slots,
    notes: noteParts.length > 0 ? noteParts.join('\n\n') : undefined,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isRemoteOrDataUrl(url: string): boolean {
  return (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('#')
  );
}

interface MdastNode {
  type: string;
  depth?: number;
  lang?: string;
  value?: string;
  url?: string;
  children?: MdastNode[];
  data?: Record<string, unknown>;
}

function collectText(node: MdastNode): string {
  if (typeof node.value === 'string') return node.value;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(collectText).join('');
}

async function renderSlotMarkdown(
  rawMarkdown: string,
  slideIndex: number,
  sourceLine: number,
  shikiTheme: string,
  resolveAsset: AssetResolver | undefined,
  assets: AssetRef[],
  diagnostics: Diagnostic[],
): Promise<{ html: string; title?: string; hasMermaid: boolean }> {
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(rawMarkdown) as unknown as MdastNode;

  let firstTitle: string | undefined;
  let hasMermaid = false;
  let listItemCount = 0;
  let maxCodeLines = 0;

  async function transformNode(node: MdastNode): Promise<void> {
    if (node.type === 'heading' && !firstTitle) {
      const text = collectText(node).trim();
      if (text) firstTitle = text;
    }

    if (node.type === 'listItem') {
      listItemCount++;
    }

    if (node.type === 'code') {
      const lang = (node.lang ?? '').trim().toLowerCase();
      const code = node.value ?? '';
      const linesCount = code.split(/\r?\n/).length;
      if (linesCount > maxCodeLines) maxCodeLines = linesCount;

      if (lang === 'mermaid') {
        hasMermaid = true;
        node.type = 'html';
        node.value = `<div class="ppt-mermaid-box"><pre class="mermaid">${escapeHtml(code)}</pre></div>`;
        return;
      }

      const highlighted = await highlightCode(code, lang, shikiTheme);
      node.type = 'html';
      node.value = highlighted;
      return;
    }

    if (node.type === 'image' && typeof node.url === 'string') {
      const rawUrl = node.url.trim();
      if (rawUrl && !isRemoteOrDataUrl(rawUrl)) {
        assets.push({ rawPath: rawUrl, slideIndex, kind: 'image' });
        if (resolveAsset) {
          const resolved = await resolveAsset(rawUrl);
          if (resolved) {
            node.url = resolved.dataUri;
          } else {
            diagnostics.push({
              level: 'warning',
              code: 'ASSET_NOT_FOUND',
              message: `本地资源未找到或无法读取：${rawUrl}`,
              slideIndex,
              line: sourceLine,
            });
          }
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        await transformNode(child);
      }
    }
  }

  await transformNode(tree);

  if (listItemCount > 8 || maxCodeLines > 22) {
    diagnostics.push({
      level: 'warning',
      code: 'SLIDE_OVERFLOW_RISK',
      message: `第 ${slideIndex + 1} 页内容密度较高（列表项 ${listItemCount}，最长代码块 ${maxCodeLines} 行），建议拆页或精简以免画布溢出。`,
      slideIndex,
      line: sourceLine,
    });
  }

  const rehypeTree = await unified()
    .use(remarkRehype, { allowDangerousHtml: true })
    .run(tree as never);

  const html = unified()
    .use(rehypeStringify, { allowDangerousHtml: true })
    .stringify(rehypeTree as never);

  return { html, title: firstTitle, hasMermaid };
}

export async function parseSlideChunk(
  chunk: RawSlideChunk,
  shikiTheme: string,
  resolveAsset: AssetResolver | undefined,
): Promise<{
  slide: SlideNode;
  assets: AssetRef[];
  diagnostics: Diagnostic[];
}> {
  const assets: AssetRef[] = [];
  const diagnostics: Diagnostic[] = [];
  const extracted = extractSlotBlocks(chunk.rawContent);

  const parsedSlots: SlideSlot[] = [];
  let slideTitle: string | undefined;
  let hasMermaid = false;

  for (const slot of extracted.slots) {
    const rendered = await renderSlotMarkdown(
      slot.rawMarkdown,
      chunk.index,
      chunk.sourceLine,
      shikiTheme,
      resolveAsset,
      assets,
      diagnostics,
    );
    if (!slideTitle && rendered.title) {
      slideTitle = rendered.title;
    }
    if (rendered.hasMermaid) {
      hasMermaid = true;
    }
    parsedSlots.push({
      name: slot.name,
      rawMarkdown: slot.rawMarkdown,
      html: rendered.html,
    });
  }

  // Handle slide-level background image asset if local path
  if (chunk.directive.bg && !isRemoteOrDataUrl(chunk.directive.bg)) {
    const bg = chunk.directive.bg;
    if (
      !bg.startsWith('#') &&
      !bg.startsWith('rgb') &&
      !bg.startsWith('hsl') &&
      !bg.startsWith('linear-gradient') &&
      !bg.startsWith('radial-gradient')
    ) {
      assets.push({
        rawPath: bg,
        slideIndex: chunk.index,
        kind: 'background',
      });
      if (resolveAsset) {
        const resolved = await resolveAsset(bg);
        if (resolved) {
          chunk.directive.bg = `url("${resolved.dataUri}")`;
        } else {
          diagnostics.push({
            level: 'warning',
            code: 'ASSET_NOT_FOUND',
            message: `背景图片资源未找到：${bg}`,
            slideIndex: chunk.index,
            line: chunk.sourceLine,
          });
        }
      }
    }
  }

  return {
    slide: {
      index: chunk.index,
      sourceLine: chunk.sourceLine,
      directive: chunk.directive,
      title: slideTitle,
      slots: parsedSlots,
      notes: extracted.notes,
      hasMermaid,
    },
    assets,
    diagnostics,
  };
}

import YAML from 'yaml';
import type {
  AspectRatio,
  DeckMeta,
  Diagnostic,
  SlideDirective,
  TransitionType,
} from '../ast/types.js';

export interface RawSlideChunk {
  index: number;
  sourceLine: number;
  rawContent: string;
  directive: SlideDirective;
}

export interface SplitResult {
  meta: DeckMeta;
  chunks: RawSlideChunk[];
  diagnostics: Diagnostic[];
}

const DEFAULT_META: DeckMeta = {
  title: 'Untitled Presentation',
  theme: 'minimal-light',
  aspectRatio: '16:9',
  transition: 'fade',
  paginate: true,
};

function normalizeAspectRatio(val: unknown): AspectRatio {
  return val === '4:3' ? '4:3' : '16:9';
}

function normalizeTransition(val: unknown): TransitionType {
  if (val === 'none' || val === 'slide' || val === 'fade') {
    return val;
  }
  return 'fade';
}

function parseDirectiveComment(line: string): Partial<SlideDirective> | null {
  const trimmed = line.trim();
  const match = /^<!--\s*(.+?)\s*-->$/.exec(trimmed);
  if (!match || !match[1]) return null;

  const body = match[1];
  const pairs = body.split(';');
  const directive: Partial<SlideDirective> = {};
  let foundKnownKey = false;

  for (const pair of pairs) {
    const colonIdx = pair.indexOf(':');
    if (colonIdx === -1) continue;
    const key = pair.slice(0, colonIdx).trim().toLowerCase();
    const value = pair.slice(colonIdx + 1).trim();
    if (!value) continue;

    if (key === 'layout') {
      directive.layout = value;
      foundKnownKey = true;
    } else if (key === 'class') {
      directive.className = value;
      foundKnownKey = true;
    } else if (key === 'transition') {
      directive.transition = normalizeTransition(value);
      foundKnownKey = true;
    } else if (key === 'bg') {
      directive.bg = value;
      foundKnownKey = true;
    }
  }

  return foundKnownKey ? directive : null;
}

function extractDirective(raw: string): {
  directive: SlideDirective;
  body: string;
} {
  const lines = raw.split(/\r?\n/);
  let firstNonEmptyIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.trim() !== '') {
      firstNonEmptyIdx = i;
      break;
    }
  }

  const baseDirective: SlideDirective = { layout: 'default' };
  if (firstNonEmptyIdx === -1) {
    return { directive: baseDirective, body: '' };
  }

  const firstLine = lines[firstNonEmptyIdx] ?? '';
  const parsed = parseDirectiveComment(firstLine);
  if (!parsed) {
    return { directive: baseDirective, body: raw.trim() };
  }

  const remaining = [
    ...lines.slice(0, firstNonEmptyIdx),
    ...lines.slice(firstNonEmptyIdx + 1),
  ]
    .join('\n')
    .trim();

  return {
    directive: {
      layout: parsed.layout ?? 'default',
      className: parsed.className,
      transition: parsed.transition,
      bg: parsed.bg,
    },
    body: remaining,
  };
}

export function splitMarkdownSlides(markdown: string): SplitResult {
  const diagnostics: Diagnostic[] = [];
  const normalized = markdown.replace(/^\uFEFF/, '');
  const lines = normalized.split(/\r?\n/);

  let cursor = 0;
  let meta: DeckMeta = { ...DEFAULT_META };

  // Parse optional YAML frontmatter at top of file
  if (lines[0]?.trim() === '---') {
    let closeIdx = -1;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i]?.trim() === '---') {
        closeIdx = i;
        break;
      }
    }

    if (closeIdx !== -1) {
      const yamlContent = lines.slice(1, closeIdx).join('\n');
      try {
        const parsed = YAML.parse(yamlContent) as Record<string, unknown> | null;
        if (parsed && typeof parsed === 'object') {
          meta = {
            title:
              typeof parsed.title === 'string' && parsed.title.trim()
                ? parsed.title.trim()
                : DEFAULT_META.title,
            author:
              typeof parsed.author === 'string' ? parsed.author.trim() : undefined,
            theme:
              typeof parsed.theme === 'string' && parsed.theme.trim()
                ? parsed.theme.trim()
                : DEFAULT_META.theme,
            aspectRatio: normalizeAspectRatio(parsed.aspectRatio),
            transition: normalizeTransition(parsed.transition),
            paginate:
              typeof parsed.paginate === 'boolean'
                ? parsed.paginate
                : DEFAULT_META.paginate,
            footer:
              typeof parsed.footer === 'string' ? parsed.footer.trim() : undefined,
            tokens:
              parsed.tokens &&
              typeof parsed.tokens === 'object' &&
              !Array.isArray(parsed.tokens)
                ? Object.fromEntries(
                    Object.entries(parsed.tokens as Record<string, unknown>).map(
                      ([k, v]) => [k, String(v)],
                    ),
                  )
                : undefined,
          };
        }
      } catch (err) {
        diagnostics.push({
          level: 'warning',
          code: 'INVALID_FRONTMATTER',
          message: `Frontmatter YAML 解析失败，已回退默认配置：${
            err instanceof Error ? err.message : String(err)
          }`,
          line: 1,
        });
      }
      cursor = closeIdx + 1;
    }
  }

  // Split remaining lines by standalone `---` outside code fences & HTML comments
  const rawSlides: Array<{ startLine: number; lines: string[] }> = [];
  let currentLines: string[] = [];
  let currentStartLine = cursor + 1;
  let activeFence: { char: string; len: number } | null = null;
  let inHtmlComment = false;

  for (let i = cursor; i < lines.length; i++) {
    const line = lines[i] ?? '';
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
      currentLines.push(line);
      continue;
    }

    const openFenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (openFenceMatch && openFenceMatch[1] && !inHtmlComment) {
      activeFence = {
        char: openFenceMatch[1][0]!,
        len: openFenceMatch[1].length,
      };
      currentLines.push(line);
      continue;
    }

    if (inHtmlComment) {
      if (trimmed.includes('-->')) {
        inHtmlComment = false;
      }
      currentLines.push(line);
      continue;
    }

    if (trimmed.startsWith('<!--') && !trimmed.includes('-->')) {
      inHtmlComment = true;
      currentLines.push(line);
      continue;
    }

    if (trimmed === '---') {
      rawSlides.push({ startLine: currentStartLine, lines: currentLines });
      currentLines = [];
      currentStartLine = i + 2;
      continue;
    }

    currentLines.push(line);
  }

  rawSlides.push({ startLine: currentStartLine, lines: currentLines });

  const chunks: RawSlideChunk[] = [];
  for (const raw of rawSlides) {
    const joined = raw.lines.join('\n').trim();
    if (!joined) continue;
    const { directive, body } = extractDirective(joined);
    chunks.push({
      index: chunks.length,
      sourceLine: raw.startLine,
      rawContent: body,
      directive,
    });
  }

  return { meta, chunks, diagnostics };
}

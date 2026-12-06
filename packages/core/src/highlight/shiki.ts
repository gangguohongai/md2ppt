import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

async function getSharedHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-light', 'github-dark'],
      langs: [
        'typescript',
        'javascript',
        'tsx',
        'jsx',
        'json',
        'yaml',
        'bash',
        'shell',
        'markdown',
        'html',
        'css',
        'python',
        'rust',
        'go',
        'sql',
      ],
    });
  }
  return highlighterPromise;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function highlightCode(
  code: string,
  lang: string | undefined,
  shikiTheme: string,
): Promise<string> {
  const normalizedLang = (lang ?? 'text').trim().toLowerCase();
  const safeTheme =
    shikiTheme === 'github-dark' ? 'github-dark' : 'github-light';

  try {
    const highlighter = await getSharedHighlighter();
    const loadedLangs = highlighter.getLoadedLanguages();
    const targetLang = loadedLangs.includes(normalizedLang)
      ? normalizedLang
      : 'text';
    return highlighter.codeToHtml(code, {
      lang: targetLang,
      theme: safeTheme,
    });
  } catch {
    return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
  }
}

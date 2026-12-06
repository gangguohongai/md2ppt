import http from 'node:http';
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { compileFileFromDisk } from './build.js';

export interface DevCommandOptions {
  port?: number;
  theme?: string;
  open?: boolean;
}

const DEV_CLIENT_SCRIPT = `
(function () {
  var es = new EventSource('/__md2ppt_events');
  es.addEventListener('reload', function () {
    window.location.reload();
  });
})();
`;

function openUrlInBrowser(url: string): void {
  if (process.platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', url], {
      detached: true,
      stdio: 'ignore',
    }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

export async function runDevCommand(
  inputPath: string,
  options: DevCommandOptions,
): Promise<void> {
  const absInput = path.resolve(inputPath);
  const watchDir = path.dirname(absInput);
  const port = options.port ?? 4173;
  const clients = new Set<http.ServerResponse>();

  let cachedHtml = '';
  let lastError: string | null = null;

  async function recompile(): Promise<void> {
    try {
      const result = await compileFileFromDisk(absInput, {
        theme: options.theme,
        devClientScript: DEV_CLIENT_SCRIPT,
      });
      cachedHtml = result.html;
      lastError = null;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  await recompile();

  const server = http.createServer((req, res) => {
    if (req.url === '/__md2ppt_events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write('retry: 1000\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    if (lastError) {
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(
        `<!DOCTYPE html><html><body style="font-family:sans-serif;padding:40px;background:#18181b;color:#fca5a5;">
<h2>md2ppt 编译错误</h2><pre>${lastError}</pre><script>${DEV_CLIENT_SCRIPT}</script></body></html>`,
      );
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(cachedHtml);
  });

  let timer: NodeJS.Timeout | null = null;
  watch(watchDir, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      await recompile();
      for (const client of clients) {
        client.write('event: reload\ndata: 1\n\n');
      }
    }, 80);
  });

  await new Promise<void>((resolve) => {
    server.listen(port, () => {
      const url = `http://localhost:${port}`;
      console.log(`md2ppt dev server running at ${url}`);
      if (options.open) {
        openUrlInBrowser(url);
      }
      resolve();
    });
  });
}

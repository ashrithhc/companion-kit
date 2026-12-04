/**
 * Build the Pages root docs page from README.md into site/dist/index.html.
 * Run after `vite build` so dist/demo already exists.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const __dirname = dirname(fileURLToPath(import.meta.url));
const siteRoot = join(__dirname, '..');
const repoRoot = join(siteRoot, '..');
const outDir = join(siteRoot, 'dist');
const readmePath = join(repoRoot, 'README.md');
const repoBlob = 'https://github.com/ashrithhc/companion-kit/blob/ahc/nov26';
const demoUrl = '/companion-kit/demo/';
const pagesRoot = '/companion-kit/';

/* Drop stale root asset folders from older single-app builds. */
await rm(join(outDir, 'assets'), { recursive: true, force: true });

const md = await readFile(readmePath, 'utf8');
let body = marked.parse(md, { async: false });

body = body.replace(/href="([^"]+)"/g, (full, href) => {
  if (/^(https?:|mailto:|#|\/)/i.test(href)) return full;
  const clean = href.replace(/^\.\//, '');
  if (
    clean.startsWith('packages/') ||
    clean.startsWith('docs/') ||
    clean.startsWith('site/') ||
    clean.startsWith('.github/') ||
    clean === 'LICENSE' ||
    clean.endsWith('.md')
  ) {
    return `href="${repoBlob}/${clean}"`;
  }
  return full;
});

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta
      name="description"
      content="companion-kit — reusable companion chrome with flight, looks, and menus."
    />
    <title>companion-kit</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Syne:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
    <style>
      :root {
        --ink: #0b1418;
        --foam: #e8f2ef;
        --foam-muted: #a7c0b8;
        --ember: #e08a3c;
        --ember-soft: #f0b574;
        --mist: #2f6b63;
        --line: rgba(232, 242, 239, 0.14);
        --font-display: 'Syne', sans-serif;
        --font-body: 'Figtree', sans-serif;
      }
      * { box-sizing: border-box; }
      html { color-scheme: dark; scroll-behavior: smooth; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: var(--font-body);
        color: var(--foam);
        background:
          radial-gradient(ellipse 80% 55% at 12% -10%, rgba(47, 107, 99, 0.4), transparent 55%),
          radial-gradient(ellipse 70% 50% at 92% 8%, rgba(224, 138, 60, 0.14), transparent 50%),
          linear-gradient(165deg, #071014 0%, #102026 42%, #0b1418 100%);
        -webkit-font-smoothing: antialiased;
      }
      a { color: var(--ember-soft); }
      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        max-width: 48rem;
        margin: 0 auto;
        padding: 1.1rem 1.4rem 0;
      }
      .topbar-brand {
        font-family: var(--font-display);
        font-weight: 700;
        color: var(--foam);
        text-decoration: none;
        letter-spacing: -0.02em;
      }
      .topbar-nav { display: flex; gap: 1rem; align-items: center; }
      .topbar-link {
        color: var(--foam-muted);
        text-decoration: none;
        font-weight: 500;
        font-size: 0.92rem;
      }
      .topbar-link:hover { color: var(--foam); }
      .cta {
        display: inline-flex;
        align-items: center;
        min-height: 2.4rem;
        padding: 0.45rem 0.95rem;
        border-radius: 0.5rem;
        background: var(--ember);
        color: #1a1008;
        font-weight: 600;
        text-decoration: none;
      }
      .cta:hover { background: var(--ember-soft); }
      .wrap {
        max-width: 48rem;
        margin: 0 auto;
        padding: 2rem 1.4rem 4rem;
      }
      .readme {
        font-size: 1.02rem;
        line-height: 1.6;
      }
      .readme > h1:first-child {
        font-family: var(--font-display);
        font-weight: 800;
        font-size: clamp(2.2rem, 6vw, 3.2rem);
        letter-spacing: -0.04em;
        line-height: 1;
        margin: 0 0 1rem;
      }
      .readme h2 {
        font-family: var(--font-display);
        font-size: 1.35rem;
        letter-spacing: -0.02em;
        margin: 2.2rem 0 0.75rem;
        padding-top: 0.4rem;
        border-top: 1px solid var(--line);
      }
      .readme h3 { margin: 1.4rem 0 0.5rem; font-size: 1.08rem; }
      .readme p, .readme ul, .readme ol { color: var(--foam-muted); }
      .readme li { margin: 0.25rem 0; }
      .readme strong { color: var(--foam); }
      .readme code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.9em;
        background: rgba(255,255,255,0.06);
        padding: 0.1em 0.35em;
        border-radius: 0.3rem;
      }
      .readme pre {
        overflow-x: auto;
        padding: 1rem 1.1rem;
        border-radius: 0.75rem;
        border: 1px solid var(--line);
        background: rgba(8, 16, 20, 0.72);
      }
      .readme pre code { background: none; padding: 0; }
      .readme table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.95rem;
        margin: 0.75rem 0 1.25rem;
      }
      .readme th, .readme td {
        text-align: left;
        padding: 0.55rem 0.65rem;
        border-bottom: 1px solid var(--line);
        vertical-align: top;
      }
      .readme th { color: var(--foam); }
      .readme td { color: var(--foam-muted); }
      .footer {
        max-width: 48rem;
        margin: 0 auto;
        padding: 0 1.4rem 3rem;
        color: var(--foam-muted);
        font-size: 0.9rem;
      }
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
      }
    </style>
  </head>
  <body>
    <header class="topbar">
      <a class="topbar-brand" href="${pagesRoot}">companion-kit</a>
      <nav class="topbar-nav">
        <a class="topbar-link" href="https://github.com/ashrithhc/companion-kit">GitHub</a>
        <a class="cta" href="${demoUrl}">Try it</a>
      </nav>
    </header>
    <main class="wrap">
      <article class="readme">
${body}
      </article>
    </main>
    <footer class="footer">
      <p>MIT · <a href="https://github.com/ashrithhc/companion-kit">ashrithhc/companion-kit</a></p>
    </footer>
  </body>
</html>
`;

await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, 'index.html'), html, 'utf8');
await writeFile(join(outDir, '.nojekyll'), '', 'utf8');
console.log('Wrote dist/index.html (docs) + .nojekyll');

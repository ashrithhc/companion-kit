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
const repoBlob = 'https://github.com/ashrithhc/companion-kit/blob/main';
const demoUrl = '/companion-kit/demo/';
const pagesRoot = '/companion-kit/';
const pagesDocs = {
  'docs/feature-catalog.md': '/companion-kit/docs/feature-catalog/',
  'docs/shepherds.md': '/companion-kit/docs/shepherds/',
  'docs/server-integration.md': '/companion-kit/docs/server-integration/',
  'feature-catalog.md': '/companion-kit/docs/feature-catalog/',
  'shepherds.md': '/companion-kit/docs/shepherds/',
  'server-integration.md': '/companion-kit/docs/server-integration/',
};

function rewriteHref(href, fromDocs) {
  if (/^(https?:|mailto:|#|\/)/i.test(href)) return href;
  let clean = href.replace(/^\.\//, '');
  if (pagesDocs[clean]) return pagesDocs[clean];
  if (clean === '../README.md') clean = 'README.md';
  else if (fromDocs && !clean.includes('/') && clean.endsWith('.md')) {
    const nested = `docs/${clean}`;
    if (pagesDocs[nested]) return pagesDocs[nested];
    clean = nested;
  }
  if (
    clean.startsWith('packages/') ||
    clean.startsWith('docs/') ||
    clean.startsWith('site/') ||
    clean.startsWith('.github/') ||
    clean === 'LICENSE' ||
    clean.endsWith('.md')
  ) {
    return `${repoBlob}/${clean}`;
  }
  return href;
}

/* Drop stale root asset folders from older single-app builds. */
await rm(join(outDir, 'assets'), { recursive: true, force: true });

const md = await readFile(readmePath, 'utf8');
let body = marked.parse(md, { async: false });

body = body.replace(/href="([^"]+)"/g, (full, href) => {
  const next = rewriteHref(href, false);
  return next === href ? full : `href="${next}"`;
});

/* Pull the README title + intro out of the body so the page can show them as a hero. */
const h1Match = body.match(/<h1>([\s\S]*?)<\/h1>\s*/);
const title = h1Match ? h1Match[1] : 'companion-kit';
if (h1Match) body = body.replace(h1Match[0], '');
const introMatch = body.match(/^\s*<p>([\s\S]*?)<\/p>\s*/);
const intro = introMatch ? introMatch[1] : '';
if (introMatch) body = body.replace(introMatch[0], '');

/* Give h2/h3 anchor ids and collect h2s for the table of contents. */
const toc = [];
const used = new Set();
const slugify = (html) => {
  const base =
    html
      .replace(/<[^>]+>/g, '')
      .replace(/&[a-z#0-9]+;/gi, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section';
  let slug = base;
  for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
  used.add(slug);
  return slug;
};
body = body.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
  const id = slugify(inner);
  if (level === '2') toc.push({ id, label: inner.replace(/<[^>]+>/g, '') });
  return `<h${level} id="${id}"><a class="anchor" href="#${id}">${inner}</a></h${level}>`;
});

const install = 'npm i @ashrithhc/companion-core @ashrithhc/companion-react';
const tocHtml = toc.map((t) => `<li><a href="#${t.id}">${t.label}</a></li>`).join('\n            ');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta
      name="description"
      content="Docs for companion-kit: small animated companions for React apps that fly, perch, and open a menu when clicked."
    />
    <title>companion-kit docs</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,800&display=swap"
      rel="stylesheet"
    />
    <style>
      :root {
        --paper: #f2f4f8;
        --ink: #17192e;
        --ink-soft: #565a75;
        --line: #d9dce6;
        --signal: #3d3df0;
        --code-bg: #1d2040;
        --code-ink: #e6e8ff;
        --font: 'Bricolage Grotesque', system-ui, sans-serif;
        --mono: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
      }
      *, *::before, *::after { box-sizing: border-box; }
      html { scroll-behavior: smooth; scroll-padding-top: 1.5rem; }
      body {
        margin: 0;
        font-family: var(--font);
        font-size: 1.0625rem;
        line-height: 1.6;
        color: var(--ink);
        background: var(--paper);
        -webkit-font-smoothing: antialiased;
      }
      a { color: var(--signal); }
      :focus-visible { outline: 3px solid var(--signal); outline-offset: 3px; }
      .page { max-width: 76rem; margin: 0 auto; padding: 0 clamp(1rem, 3vw, 2rem); }

      .topbar { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 0; }
      .wordmark { font-weight: 800; font-size: 1.1rem; letter-spacing: -0.03em; color: var(--ink); text-decoration: none; }
      .topnav { display: flex; align-items: center; gap: 1.5rem; }
      .topnav a { font-weight: 500; color: var(--ink-soft); text-decoration: none; }
      .topnav a:hover { color: var(--ink); }

      .btn {
        display: inline-flex; align-items: center; min-height: 2.9rem; padding: 0 1.35rem;
        border: 1px solid var(--line); border-radius: 999px; background: #fff;
        color: var(--ink); font-weight: 600; text-decoration: none;
      }
      .btn:hover { border-color: var(--ink); }
      .btn-solid { border-color: var(--signal); background: var(--signal); color: #fff; }
      .btn-solid:hover { border-color: var(--ink); background: var(--ink); }
      .topnav .btn { min-height: 2.4rem; padding: 0 1rem; }
      .topnav .btn-solid, .topnav .btn-solid:hover { color: #fff; }

      .hero {
        display: grid; gap: 2rem; align-items: end;
        padding: clamp(2.5rem, 8vh, 5rem) 0 clamp(2.5rem, 6vh, 4rem);
        border-bottom: 1px solid var(--line);
      }
      @media (min-width: 900px) { .hero { grid-template-columns: 1.2fr 1fr; gap: 4rem; } }
      .hero h1 {
        margin: 0; font-size: clamp(2.75rem, 7vw, 5.4rem); font-weight: 800;
        line-height: 0.95; letter-spacing: -0.05em;
      }
      .hero h1 small {
        display: block; margin-top: 0.6rem; font-size: 0.42em; font-weight: 500;
        letter-spacing: -0.03em; color: var(--ink-soft);
      }
      .hero > *, .layout > * { min-width: 0; }
      .lede { margin: 0 0 1.25rem; max-width: 34rem; font-size: 1.15rem; color: var(--ink-soft); }
      .lede strong { color: var(--ink); font-weight: 600; }
      .install {
        display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.4rem 0.4rem 1rem;
        border: 1px solid var(--line); border-radius: 14px; background: #fff;
      }
      .install code {
        flex: 1; min-width: 0; overflow-x: auto; white-space: nowrap;
        font-family: var(--mono); font-size: 0.85rem; scrollbar-width: none;
      }
      .copy {
        flex: none; padding: 0.45rem 0.9rem; border: 0; border-radius: 10px;
        background: var(--paper); color: var(--ink); font: 600 0.85rem var(--font); cursor: pointer;
      }
      .copy:hover { background: var(--line); }
      .hero-links { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1rem; }

      .layout { display: grid; gap: 2rem; padding: 2.5rem 0 4rem; }
      @media (min-width: 960px) { .layout { grid-template-columns: 14rem minmax(0, 1fr); gap: 4rem; } }

      .toc { font-size: 0.95rem; }
      .toc-title { margin: 0 0 0.6rem; font-weight: 600; }
      .toc ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.1rem; }
      .toc a {
        display: block; padding: 0.3rem 0.75rem; border-radius: 10px;
        color: var(--ink-soft); text-decoration: none; line-height: 1.35;
      }
      .toc a:hover { background: #fff; color: var(--ink); }
      .toc a[aria-current='true'] { background: #fff; color: var(--signal); font-weight: 600; }
      @media (min-width: 960px) {
        .toc { position: sticky; top: 1.5rem; align-self: start; max-height: calc(100vh - 3rem); overflow-y: auto; }
      }
      @media (max-width: 959px) {
        .toc { padding: 1rem; border-radius: 20px; background: #fff; }
        .toc ol { grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); }
      }

      .demo-card {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;
        margin-bottom: 2.5rem; padding: 1.5rem; border-radius: 28px; background: #dfe5f7;
      }
      .demo-card p { margin: 0; max-width: 32rem; }
      .demo-card strong { display: block; font-size: 1.3rem; font-weight: 800; letter-spacing: -0.03em; }

      .readme { max-width: 46rem; }
      .readme h2 {
        margin: 3rem 0 0.9rem; font-size: clamp(1.6rem, 3vw, 2.1rem); font-weight: 800;
        line-height: 1.1; letter-spacing: -0.04em;
      }
      .readme h2:first-child { margin-top: 0; }
      .readme h3 { margin: 2rem 0 0.6rem; font-size: 1.25rem; font-weight: 600; letter-spacing: -0.02em; }
      .readme .anchor { color: inherit; text-decoration: none; }
      .readme .anchor:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
      .readme p, .readme ul, .readme ol { color: var(--ink-soft); }
      .readme strong { color: var(--ink); font-weight: 600; }
      .readme li { margin: 0.3rem 0; }
      .readme :not(pre) > code {
        font-family: var(--mono); font-size: 0.86em; padding: 0.12em 0.4em;
        border-radius: 6px; background: #e4e7f0; color: var(--ink);
      }
      .code { position: relative; margin: 1rem 0 1.5rem; }
      .readme pre {
        margin: 0; overflow-x: auto; padding: 1.1rem 1.25rem; border-radius: 16px;
        background: var(--code-bg); color: var(--code-ink); font-size: 0.88rem; line-height: 1.55;
      }
      .readme pre code { font-family: var(--mono); }
      .code .copy {
        position: absolute; top: 0.6rem; right: 0.6rem;
        background: rgba(255, 255, 255, 0.1); color: var(--code-ink); opacity: 0;
      }
      .code:hover .copy, .code .copy:focus-visible { opacity: 1; }
      .code .copy:hover { background: rgba(255, 255, 255, 0.2); }
      @media (hover: none) { .code .copy { opacity: 1; } }
      .table-wrap { overflow-x: auto; margin: 1rem 0 1.5rem; border-radius: 16px; background: #fff; }
      .readme table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
      .readme th, .readme td { text-align: left; padding: 0.7rem 1rem; vertical-align: top; }
      .readme th { font-weight: 600; border-bottom: 1px solid var(--line); }
      .readme td { color: var(--ink-soft); border-top: 1px solid #eceef4; }
      .readme tr:first-child td { border-top: 0; }

      .footer { padding: 2rem 0 3rem; border-top: 1px solid var(--line); color: var(--ink-soft); font-size: 0.9rem; }
      .footer p { margin: 0; }
      .footer a { color: inherit; }
      @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
    </style>
  </head>
  <body>
    <div class="page">
      <header class="topbar">
        <a class="wordmark" href="${pagesRoot}">companion-kit</a>
        <nav class="topnav" aria-label="Site">
          <a href="https://github.com/ashrithhc/companion-kit">GitHub</a>
          <a class="btn btn-solid" href="${demoUrl}">Live demo</a>
        </nav>
      </header>

      <section class="hero">
        <h1>${title}<small>Documentation</small></h1>
        <div>
          <p class="lede">${intro}</p>
          <div class="install">
            <code>${install}</code>
            <button type="button" class="copy" data-copy="${install}">Copy</button>
          </div>
          <div class="hero-links">
            <a class="btn btn-solid" href="#install">Get started</a>
            <a class="btn" href="${demoUrl}">See it live</a>
          </div>
        </div>
      </section>

      <div class="layout">
        <nav class="toc" aria-label="On this page">
          <p class="toc-title">On this page</p>
          <ol>
            ${tocHtml}
          </ol>
        </nav>
        <main>
          <aside class="demo-card">
            <p><strong>Twenty-two companions share one stage in the demo.</strong>
            Gandalf hops around, a few others keep to short routes, and the rest sit on the shelves. Click one to open its menu.</p>
            <a class="btn btn-solid" href="${demoUrl}">Open the demo</a>
          </aside>
          <article class="readme">
${body}
          </article>
        </main>
      </div>

      <footer class="footer">
        <p>MIT licensed. Source on <a href="https://github.com/ashrithhc/companion-kit">GitHub</a>.</p>
      </footer>
    </div>
    <script>
      // Wrap code blocks and tables so they can scroll and carry a copy button.
      for (const pre of document.querySelectorAll('.readme pre')) {
        const wrap = document.createElement('div');
        wrap.className = 'code';
        pre.replaceWith(wrap);
        wrap.append(pre);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy';
        btn.textContent = 'Copy';
        btn.dataset.copy = '';
        wrap.append(btn);
      }
      for (const table of document.querySelectorAll('.readme table')) {
        const wrap = document.createElement('div');
        wrap.className = 'table-wrap';
        table.replaceWith(wrap);
        wrap.append(table);
      }
      document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.copy');
        if (!btn) return;
        const text = btn.dataset.copy || btn.parentElement.querySelector('pre')?.innerText || '';
        try {
          await navigator.clipboard.writeText(text.trim());
          btn.textContent = 'Copied';
          setTimeout(() => (btn.textContent = 'Copy'), 1800);
        } catch {}
      });
      // Highlight the section you are reading in the table of contents.
      const links = new Map(
        [...document.querySelectorAll('.toc a')].map((a) => [a.getAttribute('href').slice(1), a]),
      );
      const seen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            for (const a of links.values()) a.removeAttribute('aria-current');
            links.get(entry.target.id)?.setAttribute('aria-current', 'true');
          }
        },
        { rootMargin: '0px 0px -70% 0px' },
      );
      for (const id of links.keys()) {
        const el = document.getElementById(id);
        if (el) seen.observe(el);
      }
    </script>
  </body>
</html>
`;

function articleHtml(markdown, fromDocs) {
  let article = marked.parse(markdown, { async: false });
  article = article.replace(/href="([^"]+)"/g, (full, href) => {
    const next = rewriteHref(href, fromDocs);
    return next === href ? full : `href="${next}"`;
  });
  const ids = new Set();
  const slug = (inner) => {
    const base =
      inner
        .replace(/<[^>]+>/g, '')
        .replace(/&[a-z#0-9]+;/gi, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section';
    let id = base;
    for (let i = 2; ids.has(id); i++) id = `${base}-${i}`;
    ids.add(id);
    return id;
  };
  article = article.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    const id = slug(inner);
    return `<h${level} id="${id}"><a class="anchor" href="#${id}">${inner}</a></h${level}>`;
  });
  return article;
}

function docPage(title, article) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} · companion-kit</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap"
      rel="stylesheet"
    />
    <style>
      :root {
        --paper: #f2f4f8; --ink: #17192e; --ink-soft: #565a75; --line: #d9dce6;
        --signal: #3d3df0; --code-bg: #1d2040; --code-ink: #e6e8ff;
        --font: 'Bricolage Grotesque', system-ui, sans-serif;
        --mono: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
      }
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; font-family: var(--font); font-size: 1.0625rem; line-height: 1.6; color: var(--ink); background: var(--paper); }
      a { color: var(--signal); }
      :focus-visible { outline: 3px solid var(--signal); outline-offset: 3px; }
      .page { max-width: 52rem; margin: 0 auto; padding: 0 clamp(1rem, 3vw, 2rem) 4rem; }
      .topbar { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 0; }
      .wordmark { font-weight: 800; letter-spacing: -0.03em; color: var(--ink); text-decoration: none; }
      .topnav { display: flex; gap: 1.25rem; }
      .topnav a { color: var(--ink-soft); text-decoration: none; font-weight: 500; }
      .readme h1 { font-size: clamp(2rem, 4vw, 3rem); letter-spacing: -0.04em; line-height: 1.05; }
      .readme h2 { margin-top: 2.2rem; letter-spacing: -0.03em; }
      .readme table { border-collapse: collapse; width: 100%; font-size: 0.95rem; }
      .readme th, .readme td { border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; padding: 0.45rem 0.6rem; }
      .readme code { font-family: var(--mono); font-size: 0.88em; }
      .readme pre { overflow-x: auto; padding: 1rem; border-radius: 12px; background: var(--code-bg); color: var(--code-ink); }
      .readme pre code { color: inherit; }
    </style>
  </head>
  <body>
    <div class="page">
      <header class="topbar">
        <a class="wordmark" href="${pagesRoot}">companion-kit</a>
        <nav class="topnav" aria-label="Site">
          <a href="${pagesRoot}">Docs</a>
          <a href="${demoUrl}">Demo</a>
        </nav>
      </header>
      <article class="readme">
${article}
      </article>
    </div>
  </body>
</html>
`;
}

await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, 'index.html'), html, 'utf8');
await writeFile(join(outDir, '.nojekyll'), '', 'utf8');

const published = [
  ['docs/feature-catalog.md', 'feature-catalog', 'Feature catalog'],
  ['docs/shepherds.md', 'shepherds', 'Shepherds'],
  ['docs/server-integration.md', 'server-integration', 'Server integration'],
];
for (const [file, slug, title] of published) {
  const source = await readFile(join(repoRoot, file), 'utf8');
  const dir = join(outDir, 'docs', slug);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), docPage(title, articleHtml(source, true)), 'utf8');
}
console.log('Wrote dist/index.html, dist/docs/{feature-catalog,shepherds,server-integration}/, .nojekyll');

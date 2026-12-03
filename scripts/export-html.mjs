import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as viteBuild } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SITE_ORIGIN = 'https://projectworb.com';
const SOCIAL_IMAGE = `${SITE_ORIGIN}/assets/aistudio/image_207fe95b.png`;

const PAGES = [
  {
    id: 'home',
    outRelPath: 'index.html',
    path: '/',
    title: 'Project WoRB — World of Rohan Baldua Cartoon Universe',
    description:
      'Project WoRB: official home of the World of Rohan Baldua Cartoon Universe (WoRB-CU) — stories, webcomics, gallery, and roadmap.',
  },
  {
    id: 'about',
    outRelPath: path.join('about', 'index.html'),
    path: '/about',
    title: 'About — Project WoRB (World of Rohan Baldua)',
    description:
      'Discover the origins of Project WoRB, Roahnland satire, Rohan Baldua (The Master Himself), and the Atary Niatzon story.',
  },
  {
    id: 'projects',
    outRelPath: path.join('projects', 'index.html'),
    path: '/projects',
    title: 'Projects — Project WoRB (WoRB-CU)',
    description:
      'Explore Project WoRB webcomics, characters, and animated universe projects including The Product and Synworld.',
  },
  {
    id: 'gallery',
    outRelPath: path.join('gallery', 'index.html'),
    path: '/gallery',
    title: 'WoRB Gallery — Project WoRB',
    description:
      'Browse official artwork, character sheets, concept sketches, and illustrations from the World of Rohan Baldua Cartoon Universe.',
  },
  {
    id: 'roadmap',
    outRelPath: path.join('roadmap', 'index.html'),
    path: '/roadmap',
    title: 'Roadmap — Project WoRB',
    description:
      'Follow Project WoRB’s multi-phase strategy dossiers, milestones, and expansion roadmap across comics, animation, and media.',
  },
  {
    id: 'donate',
    outRelPath: path.join('donate', 'index.html'),
    path: '/donate',
    title: 'Donate — Project WoRB',
    description:
      'Support independent creative production for Project WoRB and the World of Rohan Baldua Cartoon Universe.',
  },
  {
    id: 'contact',
    outRelPath: path.join('contact', 'index.html'),
    path: '/contact',
    title: 'Contact — Project WoRB',
    description:
      'Get in touch directly with Rohan Baldua (The Master Himself) or the Project WoRB team for inquiries and collaborations.',
  },
];

function escapeAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildHeadTags(page) {
  const canonicalUrl = `${SITE_ORIGIN}${page.path}`;
  const title = escapeAttr(page.title);
  const description = escapeAttr(page.description);

  return `    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${SOCIAL_IMAGE}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${SOCIAL_IMAGE}" />
    <meta name="theme-color" content="#06184c" />
    <link
      rel="icon"
      type="image/svg+xml"
      href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='%2306184c'/%3E%3Cg fill='none' stroke='%23ffffff' stroke-width='6' stroke-linecap='round'%3E%3Ccircle cx='50' cy='50' r='34'/%3E%3Cline x1='50' y1='16' x2='50' y2='84'/%3E%3Cline x1='16' y1='50' x2='84' y2='50'/%3E%3Cellipse cx='50' cy='50' rx='17' ry='34'/%3E%3Cpath d='M22 31 Q50 44 78 31'/%3E%3Cpath d='M22 69 Q50 56 78 69'/%3E%3C/g%3E%3C/svg%3E"
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=ABeeZee:ital@0;1&family=Amaranth:ital,wght@0,400;1,400&family=Figtree:wght@400;500&family=Signika:wght@400;500&display=swap"
      rel="stylesheet"
    />`;
}

function buildMultiPageHtml(page) {
  return `<!doctype html>
<html lang="en">
  <head>
${buildHeadTags(page)}
    <link rel="stylesheet" href="/assets/site/app.css" />
  </head>
  <body>
    <div id="root"></div>
    <script defer src="/assets/site/app.js"></script>
  </body>
</html>
`;
}

async function compileCss() {
  const tempEntryPath = path.join(rootDir, '.worb-css-entry.html');
  const tempOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'worb-css-'));
  const tempPublicDir = fs.mkdtempSync(path.join(os.tmpdir(), 'worb-pub-'));
  const standaloneOutPath = path.join(rootDir, 'public', 'project-worb-full.html');

  // Remove stale standalone export before Tailwind scans workspace so old relative URLs are not re-emitted.
  fs.rmSync(standaloneOutPath, { force: true });

  try {
    fs.symlinkSync(path.join(rootDir, 'assets'), path.join(tempPublicDir, 'assets'), 'dir');
    fs.writeFileSync(
      tempEntryPath,
      `<!doctype html><html><head></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`,
      'utf8'
    );

    await viteBuild({
      root: rootDir,
      publicDir: tempPublicDir,
      configFile: false,
      logLevel: 'silent',
      plugins: [react(), tailwindcss()],
      resolve: {
        alias: {
          '@': rootDir,
        },
      },
      build: {
        outDir: tempOutDir,
        emptyOutDir: true,
        copyPublicDir: false,
        rollupOptions: {
          input: tempEntryPath,
        },
      },
    });

    const assetsDir = path.join(tempOutDir, 'assets');
    const cssFiles = fs
      .readdirSync(assetsDir)
      .filter((file) => file.endsWith('.css'));

    if (cssFiles.length === 0) {
      throw new Error('Compiled Tailwind CSS file not found.');
    }

    return cssFiles
      .map((file) => fs.readFileSync(path.join(assetsDir, file), 'utf8'))
      .join('\n');
  } finally {
    fs.rmSync(tempEntryPath, { force: true });
    fs.rmSync(tempOutDir, { recursive: true, force: true });
    fs.rmSync(tempPublicDir, { recursive: true, force: true });
  }
}

async function compileJs() {
  const result = await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    alias: {
      '@': rootDir,
    },
    plugins: [
      {
        name: 'skip-css-imports',
        setup(build) {
          build.onLoad({ filter: /\.css$/ }, () => ({
            contents: '',
            loader: 'js',
          }));
        },
      },
    ],
  });

  return result.outputFiles[0].text;
}

const [compiledCss, compiledJs] = await Promise.all([compileCss(), compileJs()]);

const siteAssetsDir = path.join(rootDir, 'assets', 'site');
fs.mkdirSync(siteAssetsDir, { recursive: true });
fs.writeFileSync(path.join(siteAssetsDir, 'app.css'), compiledCss, 'utf8');
fs.writeFileSync(path.join(siteAssetsDir, 'app.js'), compiledJs, 'utf8');

for (const page of PAGES) {
  const outFile = path.join(rootDir, page.outRelPath);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, buildMultiPageHtml(page), 'utf8');
}

const standaloneCss = compiledCss
  .replaceAll('/assets/aistudio/', 'assets/aistudio/')
  .replaceAll('</style', '<\\/style');
const standaloneJs = compiledJs
  .replaceAll('/assets/aistudio/', 'assets/aistudio/')
  .replaceAll('</script', '<\\/script');

const standaloneHtml = `<!doctype html>
<html lang="en">
  <head>
${buildHeadTags(PAGES[0])}
    <style>
${standaloneCss}
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script>
${standaloneJs}
    </script>
  </body>
</html>
`;

const standaloneOutPath = path.join(rootDir, 'public', 'project-worb-full.html');
fs.mkdirSync(path.dirname(standaloneOutPath), { recursive: true });
fs.writeFileSync(standaloneOutPath, standaloneHtml, 'utf8');

console.log(
  `Built ${PAGES.length} HTML pages + assets/site/app.{css,js} + public/project-worb-full.html`
);

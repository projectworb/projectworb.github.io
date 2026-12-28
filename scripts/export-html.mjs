import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import * as esbuild from 'esbuild';
import crypto from 'node:crypto';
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
    title: 'Project WoRB - The Home of WoRB',
    description:
      'Project WoRB is the organisation behind the WoRB brand and the World of Rohan Baldua Cartoon Universe (WoRB-CU) — stories, webcomics, gallery, and roadmap.',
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
    id: 'the-product',
    outRelPath: path.join('projects', 'the-product', 'index.html'),
    path: '/projects/the-product',
    title: 'The Product - Webcomic',
    description:
      'Atary Niatzon, a 14-year-old CEO in Roahnland, launches an experimental AI chatbot — sparking a cyber-hijack, global scandal, and an international manhunt.',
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
  {
    id: 'privacy',
    outRelPath: path.join('privacy', 'index.html'),
    path: '/privacy',
    title: 'Privacy Policy — Project WoRB',
    description:
      'Full Privacy Policy disclosure for Project WoRB and the WoRB brand, covering direct email contact, GitHub Pages hosting, fonts, donations, and third-party links.',
  },
];

function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj).replaceAll('</script', '<\\/script');
}

function buildPageJsonLd(page, worbData) {
  const canonicalUrl = `${SITE_ORIGIN}${page.path}`;

  if (page.id === 'gallery') {
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.title,
      url: canonicalUrl,
      description: page.description,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Project WoRB',
        url: SITE_ORIGIN,
      },
      mainEntity: {
        '@type': 'ImageGallery',
        name: 'WoRB Gallery',
        description: page.description,
        url: canonicalUrl,
        associatedMedia: worbData.WORB_GALLERY_ITEMS.map((item, idx) => ({
          '@context': 'https://schema.org/',
          '@type': 'ImageObject',
          position: idx + 1,
          name: item.title ?? `WoRB Artwork #${idx + 1}`,
          caption: item.alt,
          description: item.alt,
          contentUrl: `${SITE_ORIGIN}${item.src}`,
          url: `${SITE_ORIGIN}${item.src}`,
          width: item.width,
          height: item.height,
          license: `${SITE_ORIGIN}/license`,
          acquireLicensePage: `${SITE_ORIGIN}/contact/`,
          creditText: 'Project WoRB',
          copyrightNotice: '© 2026 Project WoRB. All Rights Reserved',
          creator: {
            '@type': 'Person',
            name: item.creator ?? 'Rohan Baldua',
          },
          ...(item.date ? { datePublished: item.date } : {}),
        })),
      },
    };
  }

  if (page.id === 'the-product') {
    const product = worbData.WORB_PROJECTS.find((p) => p.id === 'the-product');
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      url: canonicalUrl,
      description: page.description,
      primaryImageOfPage: `${SITE_ORIGIN}/assets/aistudio/image_82432ff9.png`,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Project WoRB',
        url: SITE_ORIGIN,
      },
      mainEntity: {
        '@type': 'ComicSeries',
        name: 'The Product',
        genre: 'Satirical Science Fiction',
        url: canonicalUrl,
        description: product?.synopsis?.replace(/\n\n/g, ' ') ?? page.description,
        image: [
          `${SITE_ORIGIN}/assets/aistudio/image_82432ff9.png`,
          `${SITE_ORIGIN}/assets/aistudio/PR_DUCT.pdf_1fa2f5be.png`,
          `${SITE_ORIGIN}/assets/aistudio/Story_and_Illustrations_by_ROHAN_BALDUA_0626de8e.png`,
        ],
        creator: {
          '@type': 'Person',
          name: 'Rohan Baldua',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Project WoRB',
          url: SITE_ORIGIN,
        },
      },
    };
  }

  if (page.id === 'roadmap') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      url: canonicalUrl,
      description: page.description,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Project WoRB',
        url: SITE_ORIGIN,
      },
      mainEntity: {
        '@type': 'VideoObject',
        name: 'WoRBMas 2026 : The Road Ahead for WoRB',
        description:
          'Official Project WoRB roadmap presentation covering the road ahead for WoRB and the World of Rohan Baldua Cartoon Universe.',
        thumbnailUrl: 'https://i.ytimg.com/vi/B8GvZ-1EQts/hqdefault.jpg',
        embedUrl: 'https://www.youtube.com/embed/B8GvZ-1EQts',
        contentUrl: 'https://www.youtube.com/watch?v=B8GvZ-1EQts',
        author: {
          '@type': 'Organization',
          name: 'WoRB',
          url: 'https://www.youtube.com/@ProjectWoRB',
        },
      },
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    url: canonicalUrl,
    description: page.description,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Project WoRB',
      url: SITE_ORIGIN,
    },
  };
}

function buildHeadTags(page, worbData) {
  const canonicalUrl = `${SITE_ORIGIN}${page.path}`;
  const title = escapeAttr(page.title);
  const description = escapeAttr(page.description);
  const socialImage =
    page.id === 'the-product'
      ? `${SITE_ORIGIN}/assets/aistudio/image_82432ff9.png`
      : SOCIAL_IMAGE;
  const jsonLdScript = worbData
    ? `\n    <script id="worb-page-jsonld" type="application/ld+json">${escapeJsonLd(buildPageJsonLd(page, worbData))}</script>`
    : '';

  return `    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${socialImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${socialImage}" />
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
    />
    <style>html.worb-booting,html.worb-booting body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% 44%,#00318a 0%,#001f5b 46%,#000e2e 100%) !important}html.worb-booting #root>.worb-static-shell{visibility:hidden !important;opacity:0 !important;pointer-events:none !important}</style>
    <script>(function(){document.documentElement.classList.add('worb-booting');window.setTimeout(function(){document.documentElement.classList.remove('worb-booting');},4000);})();</script>${jsonLdScript}`;
}

function buildStaticNavHtml() {
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/gallery', label: 'WoRB Gallery' },
    { href: '/roadmap', label: 'Roadmap' },
    { href: '/donate', label: 'Donate' },
    { href: '/contact', label: 'Contact' },
    { href: '/privacy', label: 'Privacy' },
  ];
  return `<header class="bg-[#06184c] text-white border-b-2 border-[#002e8b]">
      <nav aria-label="Primary" class="max-w-[1140px] mx-auto px-5 py-4 flex flex-wrap items-center gap-4">
        <a href="/" class="font-display text-white font-bold no-underline">Project WoRB</a>
        ${navLinks
          .map(
            (link) =>
              `<a href="${escapeAttr(link.href)}" class="text-white no-underline text-sm">${escapeHtml(link.label)}</a>`
          )
          .join(' ')}
      </nav>
    </header>`;
}

function buildStaticGalleryMainHtml(worbData) {
  const figuresHtml = worbData.WORB_GALLERY_ITEMS.map((item, idx) => {
    const characters = worbData.getDetectedCharactersLabel(item);
    const titlePrefix = item.title ? `${item.title}: ` : '';
    const dateSuffix = item.date ? ` (${item.date})` : '';
    const characterSuffix =
      characters && characters !== 'None' ? `. Characters featured: ${characters}.` : '.';
    const caption = `${titlePrefix}${item.alt} — Illustrated by ${item.creator ?? 'Rohan Baldua'}${dateSuffix}${characterSuffix}`;

    return `        <figure class="m-0 break-inside-avoid mb-5">
          <a href="${escapeAttr(item.src)}" class="block overflow-hidden border-2 border-[#002e8b] rounded-[16px] bg-[#dce6ff]">
            <img src="${escapeAttr(item.src)}" alt="${escapeAttr(item.alt)}" width="${item.width}" height="${item.height}" loading="${idx < 6 ? 'eager' : 'lazy'}" decoding="async" class="block w-full h-auto" />
          </a>
          <figcaption class="sr-only">${escapeHtml(caption)}</figcaption>
        </figure>`;
  }).join('\n');

  return `<main class="flex-1 bg-[#041138] text-white">
      <section aria-labelledby="gallery-title" class="max-w-[1140px] mx-auto px-5 py-12">
        <h1 id="gallery-title" class="text-white mt-0 mb-4">WoRB Gallery</h1>
        <p class="text-neutral-100 max-w-[66ch] mt-0 mb-8">
          Official Visual Archive of the World of Rohan Baldua Cartoon Universe (WoRB-CU). Explore
          characters, world-building landmarks, comic covers, and concept illustrations created by Rohan Baldua.
        </p>
        <div class="columns-1 sm:columns-2 lg:columns-3 gap-5">
${figuresHtml}
        </div>
      </section>
    </main>`;
}

function buildStaticPageShell(page, worbData) {
  const headingHtml =
    page.id === 'home'
      ? `Project WoRB <span class="sr-only">- The Home of WoRB</span>`
      : escapeHtml(page.title);

  const buildStaticTheProductMainHtml = () => {
    const product = worbData.WORB_PROJECTS.find((p) => p.id === 'the-product');
    const paragraphsHtml = (product?.synopsis ?? page.description)
      .split('\n\n')
      .map((paragraph) => `<p class="text-neutral-100 max-w-[66ch] mt-0 mb-4">${escapeHtml(paragraph)}</p>`)
      .join('\n        ');
    return `<main class="flex-1 bg-[#041138] text-white">
      <section aria-labelledby="the-product-title" class="max-w-[1140px] mx-auto px-5 py-12">
        <p class="text-sm text-[#a9c7ff] mt-0 mb-2">Flagship Webcomic · Satirical Science Fiction · Story &amp; Illustrations by Rohan Baldua</p>
        <h1 id="the-product-title" class="text-white mt-0 mb-6">The Product</h1>
        <img src="/assets/aistudio/image_82432ff9.png" alt="Charley B'wincha riding an airborne rocket engine with Clover beside her across a bright blue sky with clouds" width="2732" height="2048" class="block w-full max-w-[780px] h-auto rounded-[16px] border-2 border-white mb-8" />
        ${paragraphsHtml}
        <p class="m-0">
          <a href="/projects" class="text-white underline">Back to Projects</a>
          &middot;
          <a href="/gallery" class="text-white underline">Explore the WoRB Gallery</a>
          &middot;
          <a href="/about" class="text-white underline">Read the Atary Case Study</a>
        </p>
      </section>
    </main>`;
  };

  const mainContent =
    page.id === 'gallery'
      ? buildStaticGalleryMainHtml(worbData)
      : page.id === 'the-product'
        ? buildStaticTheProductMainHtml()
        : `<main class="flex-1 bg-[#041138] text-white">
      <section class="max-w-[1140px] mx-auto px-5 py-12">
        <h1 class="text-white mt-0 mb-4">${headingHtml}</h1>
        <p class="text-neutral-100 max-w-[66ch] mt-0 mb-6">${escapeHtml(page.description)}</p>
        <p class="m-0">
          <a href="/gallery" class="text-white underline">Explore the WoRB Gallery</a>
          &middot;
          <a href="/projects" class="text-white underline">Browse Projects</a>
          &middot;
          <a href="/about" class="text-white underline">About WoRB</a>
        </p>
      </section>
    </main>`;

  return `<div class="worb-static-shell min-h-screen flex flex-col bg-[#041138] text-white">
      ${buildStaticNavHtml()}
      ${mainContent}
    </div>`;
}

function buildMultiPageHtml(page, worbData, assetVersions) {
  return `<!doctype html>
<html lang="en">
  <head>
${buildHeadTags(page, worbData)}
    <link rel="stylesheet" href="/assets/site/app.css?v=${assetVersions.css}" />
  </head>
  <body>
    <div id="root">${buildStaticPageShell(page, worbData)}</div>
    <script defer src="/assets/site/app.js?v=${assetVersions.js}" vite-ignore></script>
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

async function loadWorbData() {
  const tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'worb-data-'));
  const outJs = path.join(tempDataDir, 'worbData.mjs');
  try {
    await esbuild.build({
      entryPoints: [path.join(rootDir, 'src', 'data', 'worbData.ts')],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: outJs,
    });
    const mod = await import(`file://${outJs}`);
    return mod;
  } finally {
    fs.rmSync(tempDataDir, { recursive: true, force: true });
  }
}

const siteAssetsDir = path.join(rootDir, 'assets', 'site');
// Remove stale compiled site bundles before Tailwind scans workspace so old classes never leak forward.
fs.rmSync(siteAssetsDir, { recursive: true, force: true });

const [compiledCss, compiledJs, worbData] = await Promise.all([
  compileCss(),
  compileJs(),
  loadWorbData(),
]);

const shortHash = (content) =>
  crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
const assetVersions = {
  css: shortHash(compiledCss),
  js: shortHash(compiledJs),
};

fs.mkdirSync(siteAssetsDir, { recursive: true });
fs.writeFileSync(path.join(siteAssetsDir, 'app.css'), compiledCss, 'utf8');
fs.writeFileSync(path.join(siteAssetsDir, 'app.js'), compiledJs, 'utf8');

for (const page of PAGES) {
  const outFile = path.join(rootDir, page.outRelPath);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, buildMultiPageHtml(page, worbData, assetVersions), 'utf8');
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
${buildHeadTags(PAGES[0], worbData)}
    <style>
${standaloneCss}
    </style>
  </head>
  <body>
    <div id="root">${buildStaticPageShell(PAGES[0], worbData)}</div>
    <script>
${standaloneJs}
    </script>
  </body>
</html>
`;

const standaloneOutPath = path.join(rootDir, 'public', 'project-worb-full.html');
fs.mkdirSync(path.dirname(standaloneOutPath), { recursive: true });
fs.writeFileSync(standaloneOutPath, standaloneHtml, 'utf8');

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function collectImagesFromFile(relFilePath) {
  const full = path.join(rootDir, relFilePath);
  if (!fs.existsSync(full)) return [];
  const src = fs.readFileSync(full, 'utf8');
  return [...new Set([...src.matchAll(/\/assets\/aistudio\/[A-Za-z0-9_.\-%]+/g)].map((m) => m[0]))].filter(
    (urlPath) => {
      const diskPath = path.join(rootDir, urlPath.slice(1));
      return fs.existsSync(diskPath) && fs.statSync(diskPath).isFile();
    }
  );
}

const lastModDate = new Date().toISOString().slice(0, 10);

const pageImageMap = {
  home: [
    ...collectImagesFromFile('src/views/HomeView.tsx').map((loc) => ({ loc, title: 'Project WoRB Home Artwork' })),
    { loc: '/assets/aistudio/unnamed_00f5a853.png', title: 'Join the Project WoRB Community' },
  ],
  about: [
    ...collectImagesFromFile('src/views/AboutView.tsx').map((loc) => ({ loc, title: 'About Project WoRB & Roahnland' })),
    ...collectImagesFromFile('src/components/InvestSlideshow.tsx').map((loc) => ({
      loc,
      title: 'Project WoRB Universe Overview Slide',
    })),
  ],
  projects: [
    ...worbData.WORB_PROJECTS.flatMap((proj) => {
      const list = [{ loc: proj.image, title: proj.title }];
      if (proj.posterImage) {
        list.push({ loc: proj.posterImage, title: `${proj.title} Poster` });
      }
      return list;
    }),
    ...collectImagesFromFile('src/views/ProjectsView.tsx').map((loc) => ({ loc, title: 'Project WoRB Showcase' })),
  ],
  'the-product': [
    { loc: '/assets/aistudio/image_82432ff9.png', title: "The Product — Charley B'wincha & Clover Key Hero Art" },
    ...worbData.WORB_PROJECTS.filter((proj) => proj.id === 'the-product').flatMap((proj) => {
      const list = [{ loc: proj.image, title: proj.title }];
      if (proj.posterImage) {
        list.push({ loc: proj.posterImage, title: `${proj.title} Poster` });
      }
      return list;
    }),
    { loc: '/assets/aistudio/Office_Interior_331b05ec.jpg', title: 'Synworld Office Interior' },
    { loc: '/assets/aistudio/Untitled_-_17_July_2026_20.48.29_30c17cb1.png', title: 'WoRB Lineup #1' },
    { loc: '/assets/aistudio/Untitled_-_4_July_2026_22.06.04_dd6d0cec.png', title: 'Anantha Aerodistrict' },
    { loc: '/assets/aistudio/Untitled_-_1_October_2024_21.28.27_98418ab0.png', title: 'Official Flag of Roahnland' },
    { loc: '/assets/aistudio/Untitled_-_3_October_2024_19.53_895c1842.jpg', title: 'Roahnland Passport' },
  ],
  gallery: [
    ...worbData.WORB_GALLERY_ITEMS.map((item) => ({ loc: item.src, title: item.alt })),
    ...collectImagesFromFile('src/views/GalleryView.tsx').map((loc) => ({ loc, title: 'WoRB Gallery Hero' })),
  ],
  roadmap: [
    ...collectImagesFromFile('src/views/RoadmapView.tsx').map((loc) => ({ loc, title: 'Project WoRB Roadmap' })),
    ...worbData.ROADMAP_DOSSIERS.flatMap((dossier) => [
      { loc: dossier.coverImage, title: dossier.title },
      ...(dossier.slides || []).map((slideLoc, idx) => ({
        loc: slideLoc,
        title: `${dossier.title} — Page ${idx + 1}`,
      })),
    ]),
  ],
  donate: collectImagesFromFile('src/views/DonateView.tsx').map((loc) => ({ loc, title: 'Support Project WoRB' })),
  contact: [{ loc: '/assets/aistudio/unnamed_00f5a853.png', title: 'Contact Project WoRB' }],
  privacy: [],
};

const pagePriorityMap = {
  home: { changefreq: 'weekly', priority: '1.0' },
  about: { changefreq: 'monthly', priority: '0.9' },
  projects: { changefreq: 'weekly', priority: '0.9' },
  'the-product': { changefreq: 'weekly', priority: '0.9' },
  gallery: { changefreq: 'weekly', priority: '0.8' },
  roadmap: { changefreq: 'weekly', priority: '0.9' },
  donate: { changefreq: 'monthly', priority: '0.7' },
  contact: { changefreq: 'monthly', priority: '0.8' },
  privacy: { changefreq: 'monthly', priority: '0.6' },
};

const generatedXmlFiles = [];

for (const page of PAGES) {
  const xmlFileName = `sitemap-${page.id}.xml`;
  const canonicalUrl = `${SITE_ORIGIN}${page.path}`;
  const { changefreq, priority } = pagePriorityMap[page.id];

  const seenLocs = new Set();
  const uniqueImages = [];
  for (const img of pageImageMap[page.id] || []) {
    if (!img.loc || seenLocs.has(img.loc)) continue;
    const relPath = img.loc.replace(/^\//, '');
    const rootDiskPath = path.join(rootDir, relPath);
    const publicDiskPath = path.join(rootDir, 'public', relPath);
    const exists =
      (fs.existsSync(rootDiskPath) && fs.statSync(rootDiskPath).isFile()) ||
      (fs.existsSync(publicDiskPath) && fs.statSync(publicDiskPath).isFile());
    if (!exists) continue;
    seenLocs.add(img.loc);
    uniqueImages.push(img);
  }

  const imageXml = uniqueImages
    .map(
      (img) => `    <image:image>
      <image:loc>${escapeXml(`${SITE_ORIGIN}${img.loc}`)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
    )
    .join('\n');

  const imageBlock = imageXml ? `\n${imageXml}` : '';
  const pageXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${escapeXml(canonicalUrl)}</loc>
    <lastmod>${lastModDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imageBlock}
  </url>
</urlset>
`;

  fs.writeFileSync(path.join(rootDir, xmlFileName), pageXml, 'utf8');
  generatedXmlFiles.push(xmlFileName);
}

const sitemapIndexEntries = generatedXmlFiles
  .map(
    (xmlFileName) => `  <sitemap>
    <loc>${escapeXml(`${SITE_ORIGIN}/${xmlFileName}`)}</loc>
    <lastmod>${lastModDate}</lastmod>
  </sitemap>`
  )
  .join('\n');

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapIndexEntries}
</sitemapindex>
`;

fs.writeFileSync(path.join(rootDir, 'sitemap.xml'), sitemapIndexXml, 'utf8');

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
fs.writeFileSync(path.join(rootDir, 'robots.txt'), robotsTxt, 'utf8');

const envIndexNowKey = process.env.INDEXNOW_KEY?.trim() || '';
if (/^[a-zA-Z0-9-]{8,128}$/.test(envIndexNowKey)) {
  fs.writeFileSync(path.join(rootDir, `${envIndexNowKey}.txt`), envIndexNowKey, 'utf8');
  fs.mkdirSync(path.join(rootDir, 'public'), { recursive: true });
  fs.writeFileSync(path.join(rootDir, 'public', `${envIndexNowKey}.txt`), envIndexNowKey, 'utf8');
}

console.log(
  `Built ${PAGES.length} HTML pages + ${generatedXmlFiles.length + 1} XML sitemaps + robots.txt + assets/site/app.{css,js} + public/project-worb-full.html`
);

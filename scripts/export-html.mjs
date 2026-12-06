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
    title: 'Project WoRB — The Home of WoRB',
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

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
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

const worbData = await loadWorbData();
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
  gallery: [
    ...worbData.WORB_GALLERY_ITEMS.map((item) => ({ loc: item.src, title: item.title || item.alt })),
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
    const diskPath = path.join(rootDir, img.loc.replace(/^\//, ''));
    if (!fs.existsSync(diskPath) || !fs.statSync(diskPath).isFile()) continue;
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

  const pageXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${escapeXml(canonicalUrl)}</loc>
    <lastmod>${lastModDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${imageXml}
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

console.log(
  `Built ${PAGES.length} HTML pages + ${generatedXmlFiles.length + 1} XML sitemaps + robots.txt + assets/site/app.{css,js} + public/project-worb-full.html`
);

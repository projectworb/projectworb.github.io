import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distAssetsDir = path.join(rootDir, 'dist', 'assets');

if (!fs.existsSync(distAssetsDir)) {
  console.error('dist/assets not found. Run "npm run build" first.');
  process.exit(1);
}

const cssFile = fs
  .readdirSync(distAssetsDir)
  .find((file) => file.startsWith('index-') && file.endsWith('.css'));

if (!cssFile) {
  console.error('Compiled Tailwind CSS file not found in dist/assets.');
  process.exit(1);
}

const compiledCss = fs
  .readFileSync(path.join(distAssetsDir, cssFile), 'utf8')
  .replaceAll('/assets/aistudio/', 'assets/aistudio/')
  .replaceAll('</style', '<\\/style');

// Bundle the React app into a standalone IIFE so double-clicking via file://
// works without ES module CORS errors while keeping every interactive feature.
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

const bundledJs = result.outputFiles[0].text
  .replaceAll('/assets/aistudio/', 'assets/aistudio/')
  .replaceAll('</script', '<\\/script');

const templateHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

const standaloneHtml = templateHtml
  .replace(/\s*<script type="module" src="\/src\/main\.tsx"><\/script>\s*/i, '\n')
  .replace('</head>', `    <style>\n${compiledCss}\n    </style>\n  </head>`)
  .replace('</body>', `    <script>\n${bundledJs}\n    </script>\n  </body>`);

const outPath = path.join(rootDir, 'public', 'project-worb-full.html');
fs.writeFileSync(outPath, standaloneHtml, 'utf8');

const sizeKb = (Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1);
console.log(`Generated standalone HTML: ${outPath} (${sizeKb} kB)`);

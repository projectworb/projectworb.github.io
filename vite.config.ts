import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distSrcAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distSrcAssets, {recursive: true, force: true});
          }
          const rootAssets = path.resolve(rootDir, 'assets');
          const distRootAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(rootAssets)) {
            fs.cpSync(rootAssets, distRootAssets, {recursive: true, force: true});
          }
          for (const routeDir of ['about', 'projects', 'gallery', 'roadmap', 'donate', 'contact', 'privacy']) {
            const srcRouteDir = path.resolve(rootDir, routeDir);
            const distRouteDir = path.resolve(distDir, routeDir);
            if (fs.existsSync(distDir) && fs.existsSync(srcRouteDir)) {
              fs.cpSync(srcRouteDir, distRouteDir, {recursive: true, force: true});
            }
          }
          for (const rootFile of [
            'sitemap.xml',
            'sitemap-home.xml',
            'sitemap-about.xml',
            'sitemap-projects.xml',
            'sitemap-the-product.xml',
            'sitemap-gallery.xml',
            'sitemap-roadmap.xml',
            'sitemap-donate.xml',
            'sitemap-contact.xml',
            'sitemap-privacy.xml',
            'robots.txt',
          ]) {
            const srcRootFile = path.resolve(rootDir, rootFile);
            const distRootFile = path.resolve(distDir, rootFile);
            if (fs.existsSync(distDir) && fs.existsSync(srcRootFile)) {
              fs.copyFileSync(srcRootFile, distRootFile);
            }
          }
          if (fs.existsSync(distDir)) {
            for (const entry of fs.readdirSync(rootDir)) {
              const match = entry.match(/^([a-zA-Z0-9-]{8,128})\.txt$/);
              if (!match) continue;
              const srcKeyFile = path.resolve(rootDir, entry);
              const content = fs.readFileSync(srcKeyFile, 'utf8').trim();
              if (content === match[1]) {
                fs.copyFileSync(srcKeyFile, path.resolve(distDir, entry));
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': import.meta.dirname,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

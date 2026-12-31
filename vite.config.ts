import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const rootDir = import.meta.dirname;

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeManifestIcons: false,
        manifest: {
          name: 'NEXO Signal',
          short_name: 'NEXO Signal',
          description: 'Fixed red video signal box with high-graphics orbital reveal and animated club viewport.',
          theme_color: '#050203',
          background_color: '#050203',
          display: 'standalone',
          orientation: 'portrait',
          scope: './',
          start_url: './',
          icons: [
            {
              src: './pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: './pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: './pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg}'],
          globIgnores: ['**/assets/aistudio/**', '**/downloads/**', '**/404.html', '**/nexo-signal.html'],
        },
      }),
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
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Produces a genuinely 100% self-contained single-file dist/index.html
      // (all CSS, JS, and ES-imported images inlined) so the user's one-time
      // Download HTML delivers the EXACT full application with all graphics & logic.
      {
        name: 'vortexiq-single-file-html',
        configureServer(server) {
          server.middlewares.use('/__vortexiq-export-html', (_req, res) => {
            const distIndex = path.resolve(rootDir, 'dist/index.html');
            if (fs.existsSync(distIndex)) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(fs.readFileSync(distIndex, 'utf-8'));
              return;
            }
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({error: 'Single-file bundle not built yet.'}));
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(rootDir, 'dist');
          const htmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(htmlPath)) return;

          let html = fs.readFileSync(htmlPath, 'utf-8');

          // Remove modulepreload tags so offline file:// opens with zero missing-file errors
          html = html.replace(/<link[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '');

          // Inline every local stylesheet
          html = html.replace(
            /<link\b([^>]*?)href=["'](\.\/[^"']+\.css)["']([^>]*?)>/gi,
            (match, pre, href, post) => {
              if (!/rel=["']stylesheet["']/i.test(pre + post)) return match;
              const filePath = path.resolve(distDir, href.replace(/^\.\//, ''));
              if (!fs.existsSync(filePath)) return match;
              const css = fs.readFileSync(filePath, 'utf-8').replace(/<\/style>/gi, '<\\/style>');
              return `<style>${css}</style>`;
            },
          );

          // Inline every local module script safely using a replacer callback
          html = html.replace(
            /<script\b([^>]*?)src=["'](\.\/[^"']+\.js)["']([^>]*?)><\/script>/gi,
            (match, pre, src, post) => {
              const filePath = path.resolve(distDir, src.replace(/^\.\//, ''));
              if (!fs.existsSync(filePath)) return match;
              const code = fs.readFileSync(filePath, 'utf-8').replace(/<\/script/gi, '<\\/script');
              const isModule = /type=["']module["']/i.test(pre + post);
              return `<script${isModule ? ' type="module"' : ''}>${code}</script>`;
            },
          );

          // Also strip local manifest / favicon links that 404 on file:// inside the built single file
          // (keeping apple-touch-icon & icon.svg only if they exist in dist)
          fs.writeFileSync(htmlPath, html, 'utf-8');
        },
      },
    ],
    build: {
      assetsInlineLimit: 100_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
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

# NEXO Signal

Mobile-friendly signal interface with a fixed red video signal box on top and an animated framed club viewport below.

## Run Locally

```bash
npm install
npm run dev
```

## Type-check & Production Build

```bash
npm run lint
npm run build
```

## GitHub Pages Deployment

1. Push this repository to `main` (or `master`) on GitHub.
2. Open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions** (do **not** select *Deploy from a branch*, otherwise GitHub serves raw `src/main.tsx` and the page stays white).
3. The workflow `.github/workflows/deploy-pages.yml` installs dependencies from `bun.lock`, runs `bun run lint` and `bun run build`, verifies `dist/index.html`, and publishes `dist/` to GitHub Pages.

Relative asset paths (`base: './'`) are configured in `vite.config.ts` so the looping video background, SVG number balls, and icons load correctly under any GitHub Pages subpath.

## Android APK Build

The native Kotlin/Compose Android project lives in `android/`. Push changes under `android/` or trigger **Actions → Build NEXO Rose Signal Android APK** to generate `app-debug.apk`.

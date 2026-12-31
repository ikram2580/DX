export const ONE_TIME_STUDIO_KEY = 'vortexiq_full_html_downloaded_v1';

declare global {
  interface Window {
    __VORTEXIQ_STANDALONE_EXPORT__?: boolean;
  }
}

export function isStandaloneExportedCopy(): boolean {
  try {
    if (typeof window !== 'undefined' && window.__VORTEXIQ_STANDALONE_EXPORT__) {
      return true;
    }
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function hasStudioDownloadedOnce(): boolean {
  if (isStandaloneExportedCopy()) return true;
  try {
    return localStorage.getItem(ONE_TIME_STUDIO_KEY) === '1';
  } catch {
    return false;
  }
}

export function markStudioDownloadedOnce(): void {
  try {
    localStorage.setItem(ONE_TIME_STUDIO_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function stampExportedHtml(rawHtml: string): string {
  const flagScript =
    '<script>window.__VORTEXIQ_STANDALONE_EXPORT__=true;try{localStorage.setItem("vortexiq_full_html_downloaded_v1","1");}catch(e){}</script>';

  // Strip any stray local favicon/manifest links so opening offline via file:// stays clean
  let clean = rawHtml
    .replace(/<link[^>]*rel=["']manifest["'][^>]*>\s*/gi, '')
    .replace(/<link[^>]*href=["']\.\/(apple-touch-icon\.png|icon\.svg|pwa-[^"']+)["'][^>]*>\s*/gi, '');

  // Inject standalone lock right after <head> so the exported file NEVER shows a Download button
  if (/<head[^>]*>/i.test(clean)) {
    clean = clean.replace(/<head[^>]*>/i, (m) => `${m}\n    ${flagScript}`);
  } else {
    clean = `${flagScript}\n${clean}`;
  }
  return clean;
}

function isBundledSingleFile(html: string): boolean {
  // Must NOT point to unbundled Vite dev entry (/src/main.tsx) or external local ./assets/*.js
  if (/src=["']\/?src\/main\.tsx/i.test(html)) return false;
  if (/<script[^>]+src=["']\.\/assets\/[^"']+\.js["']/i.test(html)) return false;
  if (html.length < 40_000) return false;
  return /<script[^>]*type=["']module["'][^>]*>[\s\S]+<\/script>/i.test(html);
}

/**
 * Downloads the EXACT full compiled VORTEXIQ React application (all graphics,
 * base64 images, CSS, 5 languages, 8 pages, and live analytics logic) as a single
 * self-contained runnable `VORTEXIQ.html` file — strictly once per browser.
 */
export async function downloadStudioHtmlOnce(): Promise<'ok' | 'locked' | 'error'> {
  if (hasStudioDownloadedOnce()) return 'locked';

  let candidateHtml: string | null = null;

  // 1) Production / Shared Preview: current page index.html IS already the single-file bundle
  try {
    const res = await fetch(`./index.html?ts=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const text = await res.text();
      if (isBundledSingleFile(text)) candidateHtml = text;
    }
  } catch {
    // ignore and try next source
  }

  // 2) Dev Server fallback: Vite middleware serves the freshly compiled single-file dist/index.html
  if (!candidateHtml) {
    try {
      const res = await fetch(`/__vortexiq-export-html?ts=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (isBundledSingleFile(text)) candidateHtml = text;
      }
    } catch {
      // ignore
    }
  }

  // 3) Last resort: current route HTML if it is itself a self-contained bundle
  if (!candidateHtml) {
    try {
      const res = await fetch(window.location.href, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (isBundledSingleFile(text)) candidateHtml = text;
      }
    } catch {
      // ignore
    }
  }

  if (!candidateHtml) {
    return 'error';
  }

  const finalHtml = stampExportedHtml(candidateHtml);
  const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'VORTEXIQ.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  markStudioDownloadedOnce();
  return 'ok';
}

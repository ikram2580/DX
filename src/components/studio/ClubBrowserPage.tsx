import { useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Globe,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import clubBrowserBackdrop from '../../assets/images/club_browser_backdrop_1798730151120.jpg';
import { StudioStrings } from '../../utils/i18n';
import { SITE_BACKGROUND_URL } from '../../utils/signalEngine';

interface SavedClub {
  id: string;
  name: string;
  url: string;
}

const BOOKMARK_KEY = 'drakorix_club_bookmarks_v1';

const DEFAULT_CLUBS: SavedClub[] = [
  {
    id: 'hgnice-default',
    name: 'HGNICE Official',
    url: SITE_BACKGROUND_URL,
  },
];

function loadBookmarks(): SavedClub[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return DEFAULT_CLUBS;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as SavedClub[]) : DEFAULT_CLUBS;
  } catch {
    return DEFAULT_CLUBS;
  }
}

function saveBookmarks(list: SavedClub[]): void {
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[\w-]+(\.[\w-]+)+/.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export function ClubBrowserPage({
  strings,
  hudOverlayEnabled,
  onToggleHudOverlay,
}: {
  strings: StudioStrings;
  hudOverlayEnabled: boolean;
  onToggleHudOverlay: () => void;
}) {
  const [bookmarks, setBookmarks] = useState<SavedClub[]>(() => loadBookmarks());
  const [urlInput, setUrlInput] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openUrl = (raw: string) => {
    const norm = normalizeUrl(raw);
    if (!norm) {
      setErrorMsg(strings.browser.invalidUrl);
      return;
    }
    setErrorMsg(null);
    setActiveUrl(norm);
    setUrlInput(norm);
    setFrameKey((k) => k + 1);
  };

  const addBookmark = () => {
    const target = normalizeUrl(urlInput || activeUrl || '');
    if (!target) {
      setErrorMsg(strings.browser.bookmarkNeedUrl);
      return;
    }
    if (bookmarks.some((b) => b.url === target)) return;
    let host = target;
    try {
      host = new URL(target).hostname.replace(/^www\./, '');
    } catch {
      // keep raw
    }
    const next = [...bookmarks, { id: `club-${Date.now()}`, name: host, url: target }];
    setBookmarks(next);
    saveBookmarks(next);
    setErrorMsg(null);
  };

  const removeBookmark = (id: string) => {
    const next = bookmarks.filter((b) => b.id !== id);
    setBookmarks(next);
    saveBookmarks(next);
  };

  const googleSearchHref = `https://www.google.com/search?q=${encodeURIComponent(
    searchInput.trim() || 'wingo club login',
  )}`;

  return (
    <div className="flex flex-col h-full min-h-[calc(100dvh-160px)] space-y-4">
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-3.5 space-y-3">
        <div className="flex flex-col lg:flex-row gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              openUrl(urlInput);
            }}
            className="flex-1 flex items-center gap-2 min-w-0"
          >
            <div className="relative flex-1 min-w-0">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={strings.browser.pastePlaceholder}
                className="w-full rounded-lg border border-slate-700/80 bg-[#070B14] pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              {strings.common.open}
            </button>
            <button
              type="button"
              onClick={addBookmark}
              title="Bookmark"
              aria-label="Save bookmark"
              className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer shrink-0"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center gap-2 lg:w-[320px] shrink-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={strings.browser.searchPlaceholder}
                className="w-full rounded-lg border border-slate-700/80 bg-[#070B14] pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            <a
              href={googleSearchHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-sky-400/60 bg-slate-900 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
            >
              {strings.common.google}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">{strings.browser.bookmarks}</span>
            {bookmarks.map((b) => (
              <div
                key={b.id}
                className={`inline-flex items-center rounded-md border text-xs overflow-hidden ${
                  activeUrl === b.url
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700/80 bg-[#070B14] text-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => openUrl(b.url)}
                  className="px-2.5 py-1 hover:bg-slate-800/70 cursor-pointer whitespace-nowrap"
                >
                  {b.name}
                </button>
                {bookmarks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBookmark(b.id)}
                    aria-label={`Remove ${b.name}`}
                    className="px-1.5 py-1 border-l border-slate-700/70 text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {activeUrl && (
              <>
                <button
                  type="button"
                  onClick={() => setFrameKey((k) => k + 1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {strings.common.reload}
                </button>
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 text-xs text-slate-300 hover:bg-slate-800"
                >
                  {strings.common.newTab}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </>
            )}
            <button
              type="button"
              onClick={onToggleHudOverlay}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                hudOverlayEnabled
                  ? 'bg-amber-400/20 border-amber-400/60 text-amber-200'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-sky-400/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {hudOverlayEnabled ? strings.browser.overlayOn : strings.browser.overlayOff}
            </button>
          </div>
        </div>

        {errorMsg && <p className="text-xs text-rose-300">{errorMsg}</p>}
      </div>

      <div className="relative flex-1 min-h-[440px] rounded-2xl border border-slate-800/90 bg-[#0D1422] overflow-hidden">
        {activeUrl ? (
          <iframe
            key={`${frameKey}-${activeUrl}`}
            src={activeUrl}
            title="Trading Club Browser"
            referrerPolicy="no-referrer"
            allow="autoplay; clipboard-read; clipboard-write; fullscreen"
            className="w-full h-full min-h-[520px] border-0 bg-white"
          />
        ) : (
          <div className="relative w-full h-full min-h-[440px] flex flex-col items-center justify-center p-6 text-center">
            <img
              src={clubBrowserBackdrop}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/70 to-transparent" />
            <div className="relative z-10 max-w-md space-y-4">
              <h2 className="text-xl font-bold text-slate-50">
                {strings.browser.title}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {strings.browser.subtitle}
              </p>
              <button
                type="button"
                onClick={() => openUrl(SITE_BACKGROUND_URL)}
                className="px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-sm font-bold cursor-pointer transition-colors"
              >
                {strings.browser.openDefault}
              </button>
              <p className="text-xs text-slate-400">
                {strings.browser.embedNote}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Globe,
  Lock,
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

  let activeHost = '';
  if (activeUrl) {
    try {
      activeHost = new URL(activeUrl).hostname.replace(/^www\./, '');
    } catch {
      activeHost = activeUrl;
    }
  }

  return (
    <div className="space-y-4">
      {/* Unified Modern Desktop Browser Window Frame */}
      <div className="rounded-2xl border border-slate-700/80 bg-[#0B1220] shadow-[0_24px_70px_rgba(0,0,0,0.62)] overflow-hidden">
        {/* Top Browser Chrome Title Bar */}
        <div className="px-4 py-2.5 bg-[#070C17] border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/85" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-t-lg bg-[#0D1526] border border-b-0 border-slate-800/90 text-xs font-semibold text-slate-200 max-w-[260px] truncate">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">{activeHost || strings.browser.title}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleHudOverlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
              hudOverlayEnabled
                ? 'bg-amber-400/20 border-amber-400/60 text-amber-200'
                : 'bg-[#0D1526] border-slate-700/80 text-slate-200 hover:border-sky-400/60 hover:text-sky-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {hudOverlayEnabled ? strings.browser.overlayOn : strings.browser.overlayOff}
          </button>
        </div>

        {/* Sleek Address Bar + Google Club Search */}
        <div className="px-3.5 py-3 bg-[#0D1526] border-b border-slate-800/80 space-y-2.5">
          <div className="flex flex-col lg:flex-row gap-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                openUrl(urlInput);
              }}
              className="flex-1 flex items-center gap-2 min-w-0"
            >
              <div className="relative flex-1 min-w-0">
                <Lock className="w-3.5 h-3.5 text-emerald-400/85 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={strings.browser.pastePlaceholder}
                  className="w-full rounded-full border border-slate-700/90 bg-[#060A13] ps-9 pe-4 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/15"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                {strings.common.open}
              </button>
              <button
                type="button"
                onClick={addBookmark}
                title="Save bookmark"
                aria-label="Save bookmark"
                className="w-9 h-9 rounded-full border border-slate-700/90 bg-[#060A13] hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <Bookmark className="w-4 h-4" />
              </button>
              {activeUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => setFrameKey((k) => k + 1)}
                    aria-label={strings.common.reload}
                    title={strings.common.reload}
                    className="w-9 h-9 rounded-full border border-slate-700/90 bg-[#060A13] hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={strings.common.newTab}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-slate-700/90 bg-[#060A13] hover:border-sky-400/60 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span className="hidden sm:inline">{strings.common.newTab}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              )}
            </form>

            <div className="flex items-center gap-2 lg:w-[290px] shrink-0">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={strings.browser.searchPlaceholder}
                  className="w-full rounded-full border border-slate-700/90 bg-[#060A13] ps-9 pe-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>
              <a
                href={googleSearchHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-slate-700/90 bg-[#060A13] hover:border-sky-400/60 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
              >
                {strings.common.google}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Bookmarks Ribbon */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 me-1">
              {strings.browser.bookmarks}
            </span>
            {bookmarks.map((b) => (
              <div
                key={b.id}
                className={`inline-flex items-center rounded-lg border text-xs overflow-hidden transition-colors ${
                  activeUrl === b.url
                    ? 'border-sky-400/70 bg-sky-500/18 text-sky-200'
                    : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600'
                }`}
              >
                <button
                  type="button"
                  onClick={() => openUrl(b.url)}
                  className="px-2.5 py-1 hover:bg-slate-800/60 cursor-pointer whitespace-nowrap font-medium"
                >
                  {b.name}
                </button>
                {bookmarks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBookmark(b.id)}
                    aria-label={`Remove ${b.name}`}
                    className="px-1.5 py-1 border-s border-slate-800 text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {errorMsg && <p className="text-xs text-rose-300">{errorMsg}</p>}
        </div>

        {/* Framed Browser Display Box */}
        <div className="relative w-full min-h-[540px] lg:min-h-[620px] bg-[#060A13]">
          {activeUrl ? (
            <iframe
              key={`${frameKey}-${activeUrl}`}
              src={activeUrl}
              title="Trading Club Browser"
              referrerPolicy="no-referrer"
              allow="autoplay; clipboard-read; clipboard-write; fullscreen"
              className="w-full h-[68vh] min-h-[540px] lg:min-h-[620px] border-0 bg-white block"
            />
          ) : (
            <div className="relative w-full min-h-[540px] lg:min-h-[620px] flex flex-col items-center justify-center p-6 sm:p-10 text-center overflow-hidden">
              <img
                src={clubBrowserBackdrop}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-38"
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.14),rgba(6,10,19,0.88)_65%,#060A13_100%)]" />

              <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-700/70 bg-[#0A1120]/82 backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.55)] space-y-5">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-300">
                  <Globe className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-50 tracking-tight">
                    {strings.browser.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {strings.browser.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openUrl(SITE_BACKGROUND_URL)}
                    className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-sm font-extrabold cursor-pointer shadow-[0_0_20px_rgba(56,189,248,0.28)] transition-colors"
                  >
                    {strings.browser.openDefault}
                  </button>
                  <a
                    href={googleSearchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-700 bg-[#060A13]/90 hover:border-sky-400/50 text-sm font-semibold text-slate-200 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    {strings.common.google}
                  </a>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800/80 pt-3">
                  {strings.browser.embedNote}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

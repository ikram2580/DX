import { SITE_BACKGROUND_URL } from '../utils/signalEngine';

export function ClubViewport() {
  return (
    <section
      aria-label="HGNICE Club viewport"
      className="relative w-full h-full overflow-hidden bg-[#f7f8ff]"
    >
      {/* Full-screen official HGNICE registration website */}
      <iframe
        id="clubViewportFrame"
        title="HGNICE Registration"
        src={SITE_BACKGROUND_URL}
        referrerPolicy="no-referrer"
        allow="autoplay; clipboard-read; clipboard-write; fullscreen"
        loading="eager"
        className="w-full h-full border-0 block bg-[#f7f8ff]"
      />
    </section>
  );
}

import {
  BLUE_ORB_IMG,
  CRYSTAL_FRAME_IMG,
  REAL_WING_IMG,
  SITE_BACKGROUND_URL,
} from './signalEngine';

export const ONE_TIME_DOWNLOAD_KEY = 'drakorix_html_downloaded_once_v9';

export function hasHtmlBeenDownloadedOnce(): boolean {
  try {
    return localStorage.getItem(ONE_TIME_DOWNLOAD_KEY) === '1';
  } catch {
    return false;
  }
}

export function markHtmlDownloadedOnce(): void {
  try {
    localStorage.setItem(ONE_TIME_DOWNLOAD_KEY, '1');
  } catch {
    // ignore storage quota errors
  }
}

async function fetchAsDataUri(url: string, mimeFallback: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to bundle asset: ${url}`);
  const blob = await res.blob();
  const typed = blob.type ? blob : new Blob([blob], { type: mimeFallback });
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Failed to encode asset: ${url}`));
    reader.readAsDataURL(typed);
  });
}

function buildStandaloneHtml(assets: { frame: string; wing: string; orb: string }): string {
  const safeFrameJson = JSON.stringify(assets.frame);
  const safeWingJson = JSON.stringify(assets.wing);
  const safeOrbJson = JSON.stringify(assets.orb);
  const safeSiteJson = JSON.stringify(SITE_BACKGROUND_URL);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>DRAKORIX</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@600;700;800&family=Outfit:wght@500;600;700;800;900&display=swap" rel="stylesheet" />
<style>
  :root {
    --navy-bg: #040812;
    --ease-hud: cubic-bezier(0.16, 1, 0.3, 1);
    --spring-hud: cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; width: 100%; height: 100%;
    overflow: hidden; background: var(--navy-bg);
    font-family: "Outfit", "Segoe UI", system-ui, sans-serif;
    -webkit-tap-highlight-color: transparent;
    user-select: none; color: #f0f9ff;
  }
  main { position: relative; width: 100vw; height: 100dvh; overflow: hidden; background: #f7f8ff; }
  #clubViewportFrame { width: 100%; height: 100%; border: 0; display: block; background: #f7f8ff; }
  #portalFxCanvas { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 35; }
  #flashBurst {
    position: fixed; inset: 0; z-index: 30; pointer-events: none; opacity: 0;
    background: radial-gradient(circle at 50% 42%, rgba(224,247,255,.45), rgba(56,189,248,.25) 38%, transparent 70%);
  }
  #flashBurst.play { animation: flashIceBurst .45s ease-out forwards; }

  #orbBtn {
    position: fixed; left: 0; top: 0; z-index: 40;
    width: 76px; height: 76px; touch-action: none;
    display: flex; align-items: center; justify-content: center; cursor: grab;
  }
  #orbBtn:active { cursor: grabbing; }
  .orb-inner { position: relative; width: 64px; height: 64px; display: flex; align-items: center; justify-content: center; }
  .orb-halo {
    position: absolute; inset: -16px; border-radius: 9999px; pointer-events: none;
    background: radial-gradient(circle, rgba(224,247,255,.62) 0%, rgba(56,189,248,.46) 40%, rgba(2,132,199,.16) 66%, transparent 78%);
    animation: orbHaloPulse 2.2s ease-in-out infinite;
  }
  .orb-ring { position: absolute; inset: -10px; pointer-events: none; animation: crystalSpin 11s linear infinite; }
  .orb-core {
    position: relative; width: 60px; height: 60px; border-radius: 9999px; overflow: hidden;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 6px 20px rgba(0,22,60,.62), 0 0 18px rgba(56,189,248,.82);
  }
  .orb-core img { width: 100%; height: 100%; object-fit: cover; border-radius: 9999px; animation: crystalSpin 2.4s linear infinite; pointer-events: none; }
  .orb-frost-arc {
    position: absolute; inset: -2px; border-radius: 9999px; pointer-events: none;
    border: 1px solid transparent; border-top-color: rgba(167,139,250,.8); border-right-color: rgba(125,211,252,.85);
    animation: crystalSpin 2.4s linear infinite;
  }

  #hudWrap {
    position: fixed; left: 0; top: 0; z-index: 40;
    width: min(252px, calc(100vw - 122px)); aspect-ratio: 1 / 1;
    touch-action: none; cursor: grab; display: none; overflow: visible;
  }
  #hudWrap.open { display: block; animation: crystalBoxEnter .42s var(--spring-hud) forwards; }
  #hudWrap:active { cursor: grabbing; }
  #hudBox {
    position: relative; width: 100%; height: 100%; overflow: visible;
    animation: floatHoverLive 4.8s ease-in-out infinite; will-change: transform;
  }
  #hudBox.dragging { animation: none; }
  #hudBox.impact { animation: crystalBoxImpact .36s var(--ease-hud) forwards; }
  .hud-back-aura {
    position: absolute; left: -38%; right: -38%; top: -12%; bottom: -12%; border-radius: 9999px;
    pointer-events: none; z-index: -2;
    background: radial-gradient(circle, rgba(56,189,248,.44) 0%, rgba(139,92,246,.24) 44%, transparent 74%);
    filter: blur(20px); animation: hudBackAuraPulse 3.2s ease-in-out infinite;
  }

  /* Rotating Dual-Element (Ice & Fire) Outer Halo + Deep Sapphire Glass Backing */
  .box-aura-halo {
    position: absolute; inset: -8%; border-radius: 9999px; pointer-events: none; z-index: -2;
    background: conic-gradient(from 0deg, rgba(56,189,248,.55), transparent 24%, rgba(251,146,60,.52) 48%, transparent 74%, rgba(125,211,252,.55));
    filter: blur(18px); opacity: .55; animation: crystalSpin 6.4s linear infinite; will-change: transform;
  }
  .oct-glass-bg {
    position: absolute; inset: 0; pointer-events: none; z-index: 0;
    clip-path: polygon(31% 11%, 69% 11%, 89% 31%, 89% 71%, 69% 90%, 31% 90%, 11% 71%, 11% 31%);
    background: radial-gradient(circle at 50% 62%, rgba(8,28,60,.96) 0%, rgba(4,12,28,.96) 62%, rgba(2,6,18,.98) 100%);
  }
  .perimeter-svg { position: absolute; inset: -2.5%; width: 105%; height: 105%; pointer-events: none; z-index: 15; overflow: visible; }
  .perim-ice { stroke-dasharray: 56 124; animation: boxPerimeterTrace 3.6s linear infinite; filter: drop-shadow(0 0 5px #38bdf8); }
  .perim-fire { stroke-dasharray: 42 138; animation: boxPerimeterTrace 3.6s linear infinite; animation-delay: -1.8s; filter: drop-shadow(0 0 5px #f97316); }

  /* Huge separate ANIME flaming wings */
  .wing-holder { position: absolute; top: 19%; width: 78%; pointer-events: none; z-index: -1; overflow: visible; }
  .wing-holder.left { right: 83%; }
  .wing-holder.right { left: 83%; transform: scaleX(-1); }
  .wing-fire-glow {
    position: absolute; left: -8%; right: -8%; top: -18%; bottom: -18%; border-radius: 9999px;
    background: radial-gradient(ellipse at 50% 60%, rgba(254,240,138,.58) 0%, rgba(249,115,22,.42) 38%, rgba(234,88,12,.14) 66%, transparent 82%);
    filter: blur(8px); mix-blend-mode: screen; animation: wingFireFlicker .85s ease-in-out infinite;
  }
  .wing-img {
    position: relative; width: 100%; height: auto; display: block; object-fit: contain; pointer-events: none;
    transform-origin: 96% 44%; animation: wingFlapLive 2.2s cubic-bezier(.45,.05,.55,.95) infinite;
    will-change: transform, filter;
  }
  #hudBox.forging .wing-img { animation: wingFlapPower .54s cubic-bezier(.42,0,.58,1) infinite; }

  #hudFrameImg {
    position: relative; z-index: 10; width: 100%; height: 100%; object-fit: contain; pointer-events: none;
    animation: frameGlowBreathe 2.6s ease-in-out infinite;
  }
  .sheen-mask {
    position: absolute; left: 18%; top: 36%; width: 64%; height: 50%;
    border-radius: 12px; overflow: hidden; pointer-events: none; z-index: 15;
  }
  .sheen-bar {
    position: absolute; top: -25%; bottom: -25%; width: 38%; mix-blend-mode: screen;
    background: linear-gradient(90deg, transparent 0%, rgba(224,247,255,.08) 30%, rgba(224,247,255,.46) 50%, rgba(125,211,252,.14) 70%, transparent 100%);
    animation: crystalSheenSweep 5.2s ease-in-out infinite;
  }
  .frame-light-orb {
    position: absolute; border-radius: 9999px; pointer-events: none; z-index: 22;
    background: radial-gradient(circle, #ffffff 0%, rgba(125,211,252,.92) 30%, rgba(56,189,248,.38) 62%, transparent 76%);
    mix-blend-mode: screen; animation: lightPulseOrb 1.9s ease-in-out infinite;
  }
  .tip-star {
    position: absolute; width: 14px; height: 14px; pointer-events: none; z-index: 25;
    background: radial-gradient(circle, #ffffff 0%, rgba(224,247,255,.9) 24%, transparent 64%);
    clip-path: polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%);
    animation: diamondTipSparkle 2.1s ease-in-out infinite;
  }
  .d1 { animation-delay: .45s; } .d2 { animation-delay: .95s; }

  .title-slot {
    position: absolute; left: 22%; top: 38.2%; width: 56%; height: 6.2%;
    display: flex; align-items: center; justify-content: center; gap: 6px; pointer-events: none; z-index: 20;
  }
  .title-txt {
    font-size: 10.2px; font-weight: 900; letter-spacing: .19em; line-height: 1; white-space: nowrap;
    background: linear-gradient(180deg, #ffffff 0%, #e0f7ff 48%, #7dd3fc 84%, #ffffff 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
    filter: drop-shadow(0 0 8px rgba(56,189,248,.9));
  }
  .title-sep { width: 1px; height: 52%; background: rgba(56,189,248,.65); border-radius: 9999px; }
  .period-txt {
    font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums;
    font-size: 8.2px; font-weight: 700; letter-spacing: .08em; color: #bae6fd; white-space: nowrap; line-height: 1;
    text-shadow: 0 0 6px rgba(56,189,248,.85);
  }
  .mandala-ring {
    position: absolute; left: 50%; top: 65.8%; translate: -50% -50%; width: 31%; aspect-ratio: 1 / 1;
    border-radius: 9999px; pointer-events: none; z-index: 15; mix-blend-mode: screen;
    background: conic-gradient(from 0deg, transparent 0deg, rgba(167,139,250,.32) 26deg, transparent 54deg, rgba(125,211,252,.28) 122deg, transparent 156deg, rgba(94,234,212,.26) 216deg, transparent 250deg, rgba(56,189,248,.3) 312deg, transparent 360deg);
    animation: crystalSpin 9.5s linear infinite;
  }
  .mandala-ring-counter {
    position: absolute; left: 50%; top: 65.8%; translate: -50% -50%; width: 39%; aspect-ratio: 1 / 1;
    border-radius: 9999px; pointer-events: none; z-index: 15; mix-blend-mode: screen;
    border: 1px dashed rgba(125,211,252,.36); box-shadow: inset 0 0 12px rgba(56,189,248,.16);
    animation: crystalSpinReverse 14s linear infinite;
  }
  #magicCanvas { position: absolute; left: -60%; top: -16%; width: 220%; height: 132%; pointer-events: none; z-index: 25; }

  #heroSlot {
    position: absolute; left: 50%; top: 65.8%; width: 32%; aspect-ratio: 1 / 1;
    display: flex; align-items: center; justify-content: center;
    pointer-events: none; z-index: 20; transform: translate(-50%, -50%);
    animation: igniteDigitReveal .62s var(--spring-hud) forwards;
  }
  #heroSlot.hidden { display: none; }
  .hero-halo { position: absolute; inset: -26%; border-radius: 9999px; mix-blend-mode: screen; animation: heroBallHalo 1.9s ease-in-out infinite; }
  .ripple {
    position: absolute; inset: 4%; border-radius: 9999px; mix-blend-mode: screen;
    border: 1.5px solid #bae6fd; animation: rippleExpand 2.8s cubic-bezier(.16,1,.3,1) infinite;
  }
  .ripple.d { animation-delay: 1.4s; }
  .hex-spin { position: absolute; inset: -10%; width: 120%; height: 120%; opacity: .85; animation: crystalSpinReverse 12s linear infinite; }
  .glint {
    position: absolute; width: 10px; height: 10px; mix-blend-mode: screen;
    background: radial-gradient(circle, #ffffff 0%, rgba(224,247,255,.92) 30%, transparent 70%);
    clip-path: polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%);
    animation: diamondTipSparkle 2.2s ease-in-out infinite;
  }
  #heroDigitSvg { position: relative; z-index: 10; width: 98%; height: 98%; overflow: visible; animation: digitFireCorePulse 1.35s ease-in-out infinite; will-change: opacity, filter; }
  .digit-flame-rise-a { animation: digitFlameRiseA 1.15s linear infinite; will-change: transform; }
  .digit-flame-rise-b { animation: digitFlameRiseB .92s linear infinite; will-change: transform; }

  #loginBox {
    position: absolute; left: 50%; top: 65.8%; transform: translate(-50%, -50%); width: 66%; z-index: 30;
  }
  #loginBox.hidden { display: none; }
  .login-inner {
    display: flex; align-items: center; gap: 6px; padding: 8px; border-radius: 12px;
    background: rgba(4,18,43,.9); border: 1px solid rgba(56,189,248,.65);
    box-shadow: 0 0 20px rgba(56,189,248,.35), inset 0 0 12px rgba(14,165,233,.18);
    backdrop-filter: blur(8px);
  }
  .tg-link {
    flex-shrink: 0; width: 28px; height: 28px; border-radius: 9999px;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, #38bdf8, #0284c7);
    box-shadow: 0 0 10px rgba(56,189,248,.7); transition: transform .15s ease;
  }
  .tg-link:active { transform: scale(.94); }
  #passInput {
    width: 100%; min-width: 0; background: rgba(7,28,61,.9);
    border: 1px solid rgba(125,211,252,.4); border-radius: 8px;
    padding: 5px 8px; font-family: "Outfit", system-ui, sans-serif;
    font-size: 11px; font-weight: 700; letter-spacing: .08em;
    color: #e0f7ff; outline: none; box-shadow: inset 0 1px 4px rgba(0,0,0,.5);
  }
  #passInput::placeholder { color: rgba(125,211,252,.6); }
  #passInput:focus { border-color: #fb923c; }

  #lockBadge {
    position: absolute; left: 37.1%; top: 85.6%; width: 25.8%; height: 8.8%;
    display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 30;
  }
  #lockBadge.hidden { display: none; }

  #refreshBtn {
    position: absolute; left: 37.1%; top: 85.6%; width: 25.8%; height: 8.8%;
    display: flex; align-items: center; justify-content: center;
    background: transparent; border: 0; border-radius: 6px; cursor: pointer; z-index: 30;
    transition: transform .15s ease;
  }
  #refreshBtn.hidden { display: none; }
  #refreshBtn:active { transform: scale(.95); }
  #refreshTxt {
    font-family: "Outfit", system-ui, sans-serif; font-size: 8.6px; font-weight: 900;
    letter-spacing: .09em; color: #031426; text-shadow: 0 1px 5px rgba(2,12,28,.92);
  }
  #refreshTxt.ready { color: #041428; animation: dotPulse 1.25s ease-in-out infinite; }
  #refreshTxt.scan { color: #0c1d36; }

  #minBtn {
    position: absolute; left: 72.1%; top: 15.8%; width: 14.2%; aspect-ratio: 1 / 1;
    display: flex; align-items: center; justify-content: center;
    background: transparent; border: 0; border-radius: 9999px; cursor: pointer; z-index: 30;
    transition: transform .15s ease; padding: 0;
  }
  #minBtn:active { transform: scale(.9); }

  @keyframes crystalSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes crystalSpinReverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes boxPerimeterTrace { 0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -360; } }
  @keyframes wingFireFlicker { 0%, 100% { opacity: .72; transform: scale(1) translateY(0); } 33% { opacity: .98; transform: scale(1.06,1.12) translateY(-3px); } 66% { opacity: .8; transform: scale(.96,1.05) translateY(-1px); } }
  @keyframes floatHoverLive {
    0%, 100% { transform: translate3d(0,0,0) rotate(-.6deg); }
    25% { transform: translate3d(0,-5px,0) rotate(.45deg); }
    50% { transform: translate3d(0,-8px,0) rotate(.65deg); }
    75% { transform: translate3d(0,-3px,0) rotate(-.35deg); }
  }
  @keyframes wingFlapLive {
    0%, 100% { transform: rotate(-8deg) scaleX(1.03) translateY(0); filter: drop-shadow(0 12px 18px rgba(0,6,22,.78)) drop-shadow(0 0 12px rgba(249,115,22,.58)) drop-shadow(0 0 22px rgba(56,189,248,.34)); }
    42% { transform: rotate(15deg) scaleX(.84) translateY(-5px); filter: drop-shadow(0 18px 26px rgba(0,8,28,.85)) drop-shadow(0 0 20px rgba(251,146,60,.86)) drop-shadow(0 0 28px rgba(254,240,138,.42)); }
    66% { transform: rotate(3deg) scaleX(.95) translateY(-1px); filter: drop-shadow(0 14px 20px rgba(0,6,22,.78)) drop-shadow(0 0 15px rgba(249,115,22,.68)) drop-shadow(0 0 20px rgba(56,189,248,.44)); }
  }
  @keyframes wingFlapPower {
    0%, 100% { transform: rotate(-20deg) scaleX(1.09) translateY(3px); filter: drop-shadow(0 16px 26px rgba(0,6,24,.86)) drop-shadow(0 0 26px rgba(251,146,60,.96)) drop-shadow(0 0 38px rgba(254,240,138,.68)); }
    44% { transform: rotate(28deg) scaleX(.72) translateY(-8px); filter: drop-shadow(0 22px 32px rgba(0,10,34,.9)) drop-shadow(0 0 30px rgba(249,115,22,1)) drop-shadow(0 0 42px rgba(125,211,252,.75)); }
  }
  @keyframes frameGlowBreathe {
    0%, 100% { filter: drop-shadow(0 14px 26px rgba(0,6,20,.72)) drop-shadow(0 0 12px rgba(56,189,248,.45)) brightness(1); }
    50% { filter: drop-shadow(0 20px 32px rgba(0,8,28,.78)) drop-shadow(0 0 22px rgba(125,211,252,.9)) brightness(1.09); }
  }
  @keyframes lightPulseOrb { 0%, 100% { opacity: .16; transform: translate(-50%,-50%) scale(.75); } 50% { opacity: .98; transform: translate(-50%,-50%) scale(1.4); } }
  @keyframes diamondTipSparkle { 0%, 100% { opacity: .2; transform: translate(-50%,-50%) scale(.65) rotate(0deg); } 50% { opacity: 1; transform: translate(-50%,-50%) scale(1.36) rotate(45deg); } }
  @keyframes heroBallHalo { 0%, 100% { opacity: .52; transform: scale(.92); } 50% { opacity: .98; transform: scale(1.16); } }
  @keyframes orbHaloPulse { 0%, 100% { opacity: .68; transform: scale(.96); } 50% { opacity: 1; transform: scale(1.08); } }
  @keyframes dotPulse { 0%, 100% { opacity: .45; transform: scale(.9); } 50% { opacity: 1; transform: scale(1.25); } }
  @keyframes crystalBoxImpact { 0% { transform: scale(1); } 30% { transform: scale(1.036); filter: brightness(1.2); } 100% { transform: scale(1); filter: brightness(1); } }
  @keyframes igniteDigitReveal { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.45); filter: brightness(2.8) drop-shadow(0 0 24px #fb923c); } 45% { opacity: 1; transform: translate(-50%,-50%) scale(1.18); filter: brightness(1.65) drop-shadow(0 0 18px #fde047); } 100% { opacity: 1; transform: translate(-50%,-50%) scale(1); filter: brightness(1); } }
  @keyframes flashIceBurst { 0% { opacity: 0; } 16% { opacity: .36; } 100% { opacity: 0; } }
  @keyframes crystalBoxEnter { 0% { opacity: 0; scale: .72; } 62% { opacity: 1; scale: 1.04; } 100% { opacity: 1; scale: 1; } }
  @keyframes hudBackAuraPulse { 0%, 100% { opacity: .35; transform: scale(.94); } 50% { opacity: .72; transform: scale(1.06); } }
  @keyframes crystalSheenSweep { 0% { transform: translateX(-180%) skewX(-24deg); opacity: 0; } 18% { opacity: .34; } 52% { transform: translateX(340%) skewX(-24deg); opacity: .24; } 60%, 100% { transform: translateX(340%) skewX(-24deg); opacity: 0; } }
  @keyframes rippleExpand { 0% { opacity: .78; transform: scale(.88); } 75% { opacity: .22; } 100% { opacity: 0; transform: scale(1.78); } }
  @keyframes innerBallShimmer { 0%, 100% { transform: translateY(0) scale(1); filter: brightness(1); } 50% { transform: translateY(-1.5px) scale(1.03); filter: brightness(1.12); } }
  @keyframes digitFlameRiseA { 0% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-22px) translateX(4px); } 100% { transform: translateY(-44px) translateX(0); } }
  @keyframes digitFlameRiseB { 0% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-18px) translateX(-4px); } 100% { transform: translateY(-36px) translateX(0); } }
  @keyframes digitFireCorePulse { 0%, 100% { opacity: .88; filter: drop-shadow(0 0 10px rgba(249,115,22,.92)) drop-shadow(0 0 22px rgba(234,88,12,.72)); } 50% { opacity: 1; filter: drop-shadow(0 0 15px rgba(254,240,138,.96)) drop-shadow(0 0 28px rgba(249,115,22,.92)); } }
</style>
</head>
<body>
<main>
  <iframe id="clubViewportFrame" title="HGNICE Registration" src="" referrerpolicy="no-referrer" allow="autoplay; clipboard-read; clipboard-write; fullscreen"></iframe>
  <canvas id="portalFxCanvas" aria-hidden="true"></canvas>
  <div id="flashBurst" aria-hidden="true"></div>

  <div id="orbBtn" role="button" tabindex="0" aria-label="Open DRAKORIX signal">
    <div class="orb-inner">
      <div class="orb-halo"></div>
      <svg viewBox="0 0 100 100" class="orb-ring">
        <defs><linearGradient id="orbCyan" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e0f7ff" /><stop offset="50%" stop-color="#38bdf8" /><stop offset="100%" stop-color="#7dd3fc" /></linearGradient></defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="url(#orbCyan)" stroke-width="2" stroke-dasharray="10 7 4 7" stroke-linecap="round" />
      </svg>
      <div class="orb-core"><img id="orbImg" alt="DRAKORIX" draggable="false" /><span class="orb-frost-arc"></span></div>
    </div>
  </div>

  <div id="hudWrap">
    <div id="hudBox">
      <span class="box-aura-halo"></span>
      <span class="hud-back-aura"></span>
      <div class="wing-holder left"><span class="wing-fire-glow"></span><img id="wingL" class="wing-img" alt="" draggable="false" /></div>
      <div class="wing-holder right"><span class="wing-fire-glow"></span><img id="wingR" class="wing-img" alt="" draggable="false" /></div>
      <div class="oct-glass-bg"></div>
      <svg viewBox="0 0 100 100" class="perimeter-svg" aria-hidden="true">
        <polygon points="31,11 69,11 90,32 90,71 69,91 31,91 10,71 10,32" fill="none" stroke="#7dd3fc" stroke-width="1.25" stroke-opacity=".92" pathLength="360" class="perim-ice" />
        <polygon points="31,11 69,11 90,32 90,71 69,91 31,91 10,71 10,32" fill="none" stroke="#fb923c" stroke-width="1.2" stroke-opacity=".9" pathLength="360" class="perim-fire" />
      </svg>
      <img id="hudFrameImg" alt="DRAKORIX anime dragon frame" draggable="false" />
      <div class="sheen-mask"><span class="sheen-bar"></span></div>
      <span class="frame-light-orb" style="left:46.8%;top:21.6%;width:11px;height:11px"></span>
      <span class="frame-light-orb d1" style="left:53.2%;top:21.6%;width:11px;height:11px"></span>
      <span class="tip-star" style="left:42.5%;top:2.0%"></span>
      <span class="tip-star d2" style="left:57.5%;top:2.0%"></span>

      <div class="title-slot"><span class="title-txt">DRAKORIX</span><span class="title-sep"></span><span id="periodTxt" class="period-txt">P·---</span></div>
      <div class="mandala-ring"></div>
      <div class="mandala-ring-counter"></div>
      <canvas id="magicCanvas"></canvas>

      <div id="loginBox">
        <div class="login-inner">
          <a class="tg-link" href="https://t.me/ikramb25freemood" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" /></svg>
          </a>
          <input id="passInput" type="password" placeholder="Password" aria-label="Password" autocomplete="off" autocapitalize="none" spellcheck="false" />
        </div>
      </div>

      <div id="heroSlot" class="hidden">
        <span id="rip1" class="ripple"></span>
        <span id="rip2" class="ripple d"></span>
        <span id="heroHalo" class="hero-halo"></span>
        <svg viewBox="0 0 100 100" class="hex-spin">
          <polygon id="hexPoly" points="50,6 88,28 88,72 50,94 12,72 12,28" fill="none" stroke="#bae6fd" stroke-width="1.25" stroke-opacity="0.65" stroke-dasharray="10 5" />
          <circle cx="50" cy="6" r="2.6" fill="#fff" />
          <circle id="hexDotB" cx="50" cy="94" r="2.4" fill="#c084fc" />
        </svg>
        <span class="glint" style="top:2%;right:6%"></span>
        <span class="glint d2" style="bottom:6%;left:6%"></span>
        <svg id="heroDigitSvg" viewBox="0 0 120 120" role="img" aria-label="Signal number">
          <defs>
            <clipPath id="dgFireClip">
              <text id="dgClipTxt" x="60" y="62" text-anchor="middle" dominant-baseline="central" font-family="Outfit,system-ui,sans-serif" font-weight="900" font-size="88">0</text>
            </clipPath>
            <linearGradient id="dgFireBase" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#9a3412" />
              <stop offset="28%" stop-color="#ea580c" />
              <stop offset="60%" stop-color="#fb923c" />
              <stop offset="84%" stop-color="#fde047" />
              <stop offset="100%" stop-color="#fffbeb" />
            </linearGradient>
            <linearGradient id="dgFireCore" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#ea580c" stop-opacity="0.9" />
              <stop offset="50%" stop-color="#facc15" stop-opacity="0.95" />
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0.98" />
            </linearGradient>
          </defs>
          <polygon points="60,8 104,60 60,112 16,60" fill="rgba(22,8,4,0.52)" stroke="#fb923c" stroke-width="1.2" stroke-opacity="0.48" />
          <text id="dgShadow" x="60" y="65" text-anchor="middle" dominant-baseline="central" font-family="Outfit,system-ui,sans-serif" font-weight="900" font-size="88" fill="#431407" opacity="0.7">0</text>
          <g clip-path="url(#dgFireClip)">
            <rect x="0" y="0" width="120" height="120" fill="url(#dgFireBase)" />
            <g class="digit-flame-rise-a" fill="#fde047" opacity="0.78">
              <path d="M-10,164 C8,144 26,174 44,148 C62,126 80,170 98,144 C116,126 130,154 140,140 L140,190 L-10,190 Z" />
              <path d="M-10,120 C8,100 26,130 44,104 C62,82 80,126 98,100 C116,82 130,110 140,96 L140,146 L-10,146 Z" />
              <path d="M-10,76 C8,56 26,86 44,60 C62,38 80,82 98,56 C116,38 130,66 140,52 L140,102 L-10,102 Z" />
              <path d="M-10,32 C8,12 26,42 44,16 C62,-6 80,38 98,12 C116,-6 130,22 140,8 L140,58 L-10,58 Z" />
            </g>
            <g class="digit-flame-rise-b" fill="url(#dgFireCore)" opacity="0.82">
              <path d="M8,148 Q22,126 30,148 Q42,118 52,146 Q68,120 76,148 Q92,122 104,148 L108,162 L4,162 Z" />
              <path d="M8,112 Q22,90 30,112 Q42,82 52,110 Q68,84 76,112 Q92,86 104,112 L108,126 L4,126 Z" />
              <path d="M8,76 Q22,54 30,76 Q42,46 52,74 Q68,48 76,76 Q92,50 104,76 L108,90 L4,90 Z" />
              <path d="M8,40 Q22,18 30,40 Q42,10 52,38 Q68,12 76,40 Q92,14 104,40 L108,54 L4,54 Z" />
            </g>
            <rect x="0" y="0" width="120" height="120" fill="#fff7ed" opacity="0.16" />
          </g>
          <text id="dgRimTxt" x="60" y="62" text-anchor="middle" dominant-baseline="central" font-family="Outfit,system-ui,sans-serif" font-weight="900" font-size="88" fill="none" stroke="#fef08a" stroke-width="2.0" stroke-opacity="0.85" stroke-linejoin="round">0</text>
        </svg>
      </div>

      <button id="refreshBtn" class="hidden" type="button" aria-label="Reveal confirmed signal"><span id="refreshTxt">REFRESH</span></button>
      <div id="lockBadge" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="#041428" opacity="0.85"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Z" /></svg></div>
      <button id="minBtn" type="button" aria-label="Minimize signal box">
        <svg viewBox="0 0 64 64" width="88%" height="88%">
          <defs>
            <linearGradient id="xg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8" /><stop offset="50%" stop-color="#0284c7" /><stop offset="100%" stop-color="#0f172a" /></linearGradient>
            <linearGradient id="xg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f7ff" /><stop offset="100%" stop-color="#a5f3fc" /></linearGradient>
          </defs>
          <polygon points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20" fill="url(#xg1)" stroke="url(#xg2)" stroke-width="2.4" />
          <polygon points="22,10 42,10 54,22 54,42 42,54 22,54 10,42 10,22" fill="#0c4a6e" fill-opacity="0.58" stroke="#bae6fd" stroke-width="1" stroke-opacity="0.72" />
          <path d="M21 21 L43 43 M43 21 L21 43" stroke="#fff" stroke-width="6.4" stroke-linecap="round" />
          <path d="M21 21 L43 43 M43 21 L21 43" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
        </svg>
      </button>
    </div>
  </div>
</main>

<script>
(() => {
  const FRAME_DATA = ${safeFrameJson};
  const WING_DATA = ${safeWingJson};
  const ORB_DATA = ${safeOrbJson};
  const SITE_URL = ${safeSiteJson};

  const API_1M_TIMER = 'https://draw.ar-lottery01.com/WinGo/WinGo_1M.json';
  const API_1M_AR = 'https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json?pageSize=20&pageNo=1';
  const API_1M_500 = 'https://sky-predictor-1012593186417.asia-southeast1.run.app/api/wingo-history-1m-500';
  const LOCK_KEY = 'drakorix_locked_signals_v5';

  const THEMES = [
    { gs:'#fff', gm:'#93c5fd', ge:'#a855f7', ai:'rgba(167,139,250,.78)', ao:'rgba(56,189,248,.44)', ice:'#bae6fd', fl:'#c084fc', sh:'#ddd6fe' },
    { gs:'#f0fdfa', gm:'#5eead4', ge:'#0ea5e9', ai:'rgba(45,212,191,.76)', ao:'rgba(14,165,233,.42)', ice:'#99f6e4', fl:'#38bdf8', sh:'#a7f3d0' },
    { gs:'#fff', gm:'#67e8f9', ge:'#6366f1', ai:'rgba(103,232,249,.8)', ao:'rgba(99,102,241,.44)', ice:'#a5f3fc', fl:'#818cf8', sh:'#bae6fd' },
    { gs:'#ecfeff', gm:'#34d399', ge:'#3b82f6', ai:'rgba(52,211,153,.75)', ao:'rgba(59,130,246,.42)', ice:'#a7f3d0', fl:'#60a5fa', sh:'#99f6e4' },
    { gs:'#fdf4ff', gm:'#c4b5fd', ge:'#06b6d4', ai:'rgba(196,181,253,.78)', ao:'rgba(6,182,212,.44)', ice:'#a5f3fc', fl:'#a78bfa', sh:'#e0e7ff' },
    { gs:'#f0fdf4', gm:'#2dd4bf', ge:'#8b5cf6', ai:'rgba(45,212,191,.76)', ao:'rgba(139,92,246,.44)', ice:'#5eead4', fl:'#a78bfa', sh:'#bae6fd' },
    { gs:'#fefce8', gm:'#7dd3fc', ge:'#f59e0b', ai:'rgba(251,191,36,.68)', ao:'rgba(56,189,248,.46)', ice:'#bae6fd', fl:'#fbbf24', sh:'#e0f2fe' },
    { gs:'#fff', gm:'#38bdf8', ge:'#10b981', ai:'rgba(56,189,248,.8)', ao:'rgba(16,185,129,.42)', ice:'#7dd3fc', fl:'#34d399', sh:'#cffafe' },
    { gs:'#fffbeb', gm:'#a78bfa', ge:'#38bdf8', ai:'rgba(167,139,250,.76)', ao:'rgba(251,191,36,.38)', ice:'#c4b5fd', fl:'#fbbf24', sh:'#e0f7ff' },
    { gs:'#fff', gm:'#6ee7b7', ge:'#6366f1', ai:'rgba(110,231,183,.76)', ao:'rgba(99,102,241,.46)', ice:'#a7f3d0', fl:'#818cf8', sh:'#ddd6fe' },
  ];

  const DIR_POOLS = { HIGH: [5,6,7,8,9], LOW: [0,1,2,3,4] };
  const JOINT_POOLS = { RED_HIGH:[6,8], RED_LOW:[0,2,4], GREEN_HIGH:[5,7,9], GREEN_LOW:[1,3] };
  const ALL_JOINTS = ['RED_HIGH','RED_LOW','GREEN_HIGH','GREEN_LOW'];
  const getColor = (n) => (n % 2 === 0 ? 'RED' : 'GREEN');
  const getDir = (n) => (n >= 5 ? 'HIGH' : 'LOW');
  const getJoint = (n) => getColor(n) + '_' + getDir(n);
  const splitJoint = (j) => { const p = j.split('_'); return { color: p[0], direction: p[1] }; };

  function classifyBit(seq) {
    const n = seq.length, nw = seq[0], opp = nw === 1 ? 0 : 1;
    let st = 1; for (let i = 1; i < n; i++) { if (seq[i] === nw) st++; else break; }
    if (st >= 4) return { t: nw, w: 21 + Math.min(7, st) };
    if (n >= 4 && seq[1] === seq[2] && seq[2] === seq[3] && seq[0] !== seq[1]) return { t: nw, w: 17 };
    let z = 1; for (let i = 1; i < n; i++) { if (seq[i] !== seq[i-1]) z++; else break; }
    if (z >= 4) return { t: opp, w: 19 + Math.min(6, z) };
    if (n >= 4 && seq[0] === seq[1] && seq[2] === seq[3] && seq[0] !== seq[2]) return { t: opp, w: 20 };
    if (n >= 6 && seq[0] === seq[1] && seq[1] === seq[2] && seq[3] === seq[4] && seq[4] === seq[5] && seq[0] !== seq[3]) return { t: opp, w: 23 };
    let ones = 0; for (let i = 0; i < n; i++) ones += seq[i];
    if (Math.abs(ones - (n - ones)) >= 3) return { t: ones > n - ones ? 0 : 1, w: 15 };
    if (Math.abs(ones - (n - ones)) === 2) return { t: ones > n - ones ? 0 : 1, w: 12 };
    return { t: st === 2 ? nw : opp, w: 11 };
  }
  function maskBits(m, len) { const a = []; for (let i = 0; i < len; i++) a.push((m >> i) & 1); return a; }

  const COLOR_MATRIX = [], DIR_MATRIX = [];
  for (let len = 2; len <= 11; len++) {
    for (let m = 0; m < (1 << len); m++) {
      const c = classifyBit(maskBits(m, len));
      COLOR_MATRIX.push({ w: len, m, t: c.t, wt: c.w });
      DIR_MATRIX.push({ w: len, m, t: c.t, wt: c.w });
    }
  }
  let s1 = 0; while (COLOR_MATRIX.length < 8200) { const m = (Math.imul(s1+1,2654435761)^((s1+7)*193))&0xfff; const c = classifyBit(maskBits(m,12)); COLOR_MATRIX.push({w:12,m,t:c.t,wt:c.w+3}); s1++; }
  let s2 = 0; while (DIR_MATRIX.length < 8192) { const m = (Math.imul(s2+3,2246822519)^((s2+11)*317))&0x1fff; const c = classifyBit(maskBits(m,13)); DIR_MATRIX.push({w:13,m,t:c.t,wt:c.w+4}); s2++; }

  function scanMatrix(bits, mat) {
    const len = Math.min(bits.length, 13);
    let packed = 0; for (let i = 0; i < len; i++) if (bits[i] === 1) packed |= (1 << i);
    let one = 0, zero = 0;
    for (let i = 0; i < mat.length; i++) {
      const s = mat[i], el = Math.min(s.w, len); if (el < 2) continue;
      let d = (s.m & ((1 << el) - 1)) ^ (packed & ((1 << el) - 1)), mis = 0;
      while (d) { mis += d & 1; d >>= 1; }
      const ex = mis === 0 && s.w <= len;
      if (ex || (s.w >= 6 && mis <= 1)) {
        const wt = s.wt * (ex ? 3.2 : 1) + (ex ? s.w * 2.2 : 0);
        if (s.t === 1) one += wt; else zero += wt;
      }
    }
    return { one, zero };
  }
  function runBias(bits) {
    if (bits.length < 6) return 0;
    const nw = bits[0]; let cl = 1; for (let i = 1; i < bits.length; i++) { if (bits[i] === nw) cl++; else break; }
    let cont = 0, brk = 0, run = 1;
    for (let i = bits.length - 2; i >= 1; i--) {
      if (bits[i] === bits[i+1]) run++; else run = 1;
      if (run === cl) { if (bits[i-1] === bits[i]) cont++; else brk++; }
    }
    return cont + brk >= 3 ? (cont - brk) / (cont + brk) : 0;
  }
  function autoCorr(bits) {
    const n = Math.min(bits.length, 110); if (n < 16) return 0;
    let best = 0, bias = 0;
    for (let lag = 1; lag <= 14; lag++) {
      if (n <= lag + 4) continue;
      let same = 0, tot = 0; for (let i = 0; i + lag < n; i++) { if (bits[i] === bits[i+lag]) same++; tot++; }
      const corr = (same / tot) * 2 - 1, mag = Math.abs(corr);
      if (mag > best && mag >= 0.2) { best = mag; const ref = bits[lag-1]; bias = ((corr > 0 ? ref : (ref ? 0 : 1)) ? 1 : -1) * mag * 24; }
    }
    return bias;
  }
  function zRev(bits) {
    let b = 0;
    [[6,11],[12,10],[24,8],[50,5]].forEach(([w,wt]) => {
      if (bits.length < w) return;
      let o = 0; for (let i = 0; i < w; i++) o += bits[i];
      const z = (o / w - 0.5) / Math.sqrt(0.25 / w);
      if (Math.abs(z) >= 1.1) b += -Math.sign(z) * Math.min(2.6, Math.abs(z)) * wt * 0.68;
    });
    return b;
  }
  function calibrate(bits) {
    const sample = Math.min(36, bits.length - 10);
    if (sample < 10) return { wf: 1, wz: 1, wl: 1, fm: 0 };
    let hf = 0, hfl = 0, hz = 0, tz = 0, hl = 0, tl = 0;
    for (let i = 0; i < sample; i++) {
      const a = bits[i], past = bits.slice(i + 1);
      if (a === past[0]) hf++; else hfl++;
      const zv = zRev(past); if (Math.abs(zv) >= 2.5) { tz++; if (a === (zv > 0 ? 1 : 0)) hz++; }
      const lg = autoCorr(past); if (Math.abs(lg) >= 3) { tl++; if (a === (lg > 0 ? 1 : 0)) hl++; }
    }
    const sc = (h, t) => t < 4 ? 1 : Math.max(0.55, Math.min(1.85, 1 + (h / t - 0.5) * 2.4));
    return { wf: Math.max(0.55, Math.min(1.85, 1 + Math.abs(hf - hfl) / sample * 2.2)), wz: sc(hz, tz), wl: sc(hl, tl), fm: (hf - hfl) / sample * 2 };
  }
  function hashP(s, salt) { let h = 2166136261 ^ salt; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h >>> 0); }
  function getUtcIssue(ms) { const d = new Date(ms); return '' + d.getUTCFullYear() + String(d.getUTCMonth()+1).padStart(2,'0') + String(d.getUTCDate()).padStart(2,'0') + '10001' + String(d.getUTCHours()*60+d.getUTCMinutes()+1).padStart(4,'0'); }
  function getUtcEnd(ms) { return (Math.floor(ms / 60000) + 1) * 60000; }
  function nextIssue(p) { try { return (BigInt(p) + 1n).toString(); } catch { return String((parseInt(p,10)||0)+1); } }
  function compareP(a, b) { try { const x = BigInt(a), y = BigInt(b); return x > y ? 1 : x < y ? -1 : 0; } catch { return a.localeCompare(b); } }
  function short3(p) { const s = String(p || '').replace(/\\D/g, ''); return s.length >= 3 ? s.slice(-3) : s.padStart(3, '0') || '000'; }
  function loadLocks() { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || '{}') || {}; } catch { return {}; } }
  function saveLock(sig) { try { const m = loadLocks(); m[sig.targetPeriod] = sig; const ks = Object.keys(m).sort(compareP); while (ks.length > 60) delete m[ks.shift()]; localStorage.setItem(LOCK_KEY, JSON.stringify(m)); } catch {} }

  function computeSignal(targetPeriod, history, source) {
    const locks = loadLocks(), cached = locks[targetPeriod];
    if (cached && (cached.source === 'live' || source === 'local')) return cached;
    const cBits = history.map((h) => getColor(h.digit) === 'RED' ? 1 : 0);
    const dBits = history.map((h) => getDir(h.digit) === 'HIGH' ? 1 : 0);
    const cCal = calibrate(cBits), dCal = calibrate(dBits);
    const cM = scanMatrix(cBits, COLOR_MATRIX), dM = scanMatrix(dBits, DIR_MATRIX);
    const cTot = Math.max(1, cM.one + cM.zero), dTot = Math.max(1, dM.one + dM.zero);
    const cBias = { RED: (cM.one/cTot)*38, GREEN: (cM.zero/cTot)*38 };
    const dBias = { HIGH: (dM.one/dTot)*48, LOW: (dM.zero/dTot)*48 };
    const cRun = runBias(cBits), dRun = runBias(dBits), cA = autoCorr(cBits), dA = autoCorr(dBits), cZ = zRev(cBits), dZ = zRev(dBits);
    const jScore = { RED_HIGH:0, RED_LOW:0, GREEN_HIGH:0, GREEN_LOW:0 }, dVotes = new Array(10).fill(0), dDirV = { HIGH:0, LOW:0 };
    const aData = history.slice(0, Math.min(180, history.length));
    for (const L of [7,6,5,4,3,2]) {
      if (aData.length <= L + 2) continue;
      for (let end = 1; end + L <= aData.length; end++) {
        let eJ=true, eC=true, eD=true;
        for (let k = 0; k < L; k++) { const a=aData[k].digit, b=aData[end+k].digit; if(getJoint(a)!==getJoint(b))eJ=false; if(getColor(a)!==getColor(b))eC=false; if(getDir(a)!==getDir(b))eD=false; if(!eJ&&!eC&&!eD)break; }
        if (eJ || eD || eC) {
          const f = aData[end-1].digit, fj = getJoint(f), fd = getDir(f), rec = 1 + (aData.length-end)/aData.length;
          if (eJ) { const w = L*L*1.15*3.8*rec; jScore[fj]+=w*.56; dDirV[fd]+=w*1.25; dVotes[f]+=w*2.2; }
          else if (eD) { const w = L*L*1.15*1.65*rec; jScore[fj]+=w*.5; dDirV[fd]+=w*1.3; dVotes[f]+=w*.7; }
          else { const w = L*L*1.15*1.2*rec; jScore[fj]+=w*.56; dVotes[f]+=w*.55; }
        }
      }
    }
    const lastD = history[0] ? history[0].digit : null;
    const lastC = lastD !== null ? getColor(lastD) : null;
    const lastDir = lastD !== null ? getDir(lastD) : null;
    const hMap = new Map(history.map((h) => [h.period, h.digit]));
    const past = Object.values(locks).filter((s) => s.targetPeriod !== targetPeriod && hMap.has(s.targetPeriod)).sort((a,b) => compareP(b.targetPeriod, a.targetPeriod));
    let loss = 0; const mD = new Set(), mJ = new Set();
    for (const s of past) { const act = hMap.get(s.targetPeriod); if (act === s.digit || (getDir(act) === s.direction && getColor(act) === s.color)) break; loss++; mD.add(s.digit); mJ.add(s.jointState); if (loss >= 6) break; }
    const lp = past[0] || null, la = lp ? hMap.get(lp.targetPeriod) : undefined;
    const dirS = { HIGH: dBias.HIGH + dDirV.HIGH*.42 + dA*dCal.wl + dZ*dCal.wz, LOW: dBias.LOW + dDirV.LOW*.42 - dA*dCal.wl - dZ*dCal.wz };
    if (lastDir) { dirS[lastDir] += dRun*20*dCal.wf; dirS[lastDir==='HIGH'?'LOW':'HIGH'] -= dRun*14*dCal.wf; }
    if (loss >= 1 && la !== undefined && lp) {
      const b = Math.min(64, 24 + loss*12);
      if (dCal.fm >= 0) dirS[getDir(la)] += b*.72; else dirS[lp.direction==='HIGH'?'LOW':'HIGH'] += b*.72;
      if (getDir(la) !== lp.direction) dirS[lp.direction] -= b*.38;
    }
    const primDir = dirS.HIGH >= dirS.LOW ? 'HIGH' : 'LOW';
    ALL_JOINTS.forEach((j) => {
      const { color, direction } = splitJoint(j);
      let s = jScore[j] + cBias[color] + dBias[direction] + (direction===primDir?28:0);
      if (lastC) s += (color===lastC ? cRun*16 : -cRun*11) * cCal.wf;
      s += (color==='RED' ? cA*cCal.wl + cZ*cCal.wz : -cA*cCal.wl - cZ*cCal.wz);
      if (loss >= 1 && la !== undefined && lp) {
        const b = Math.min(62, 24 + loss*13);
        if (getJoint(la) === j) s += b*.85;
        if (getColor(la) !== lp.color && color !== lp.color) s += b*.58;
        if (mJ.has(j)) s -= b*.72;
      }
      jScore[j] = s + (hashP(targetPeriod+j, 41) % 10) * 0.025;
    });
    const winJ = [...ALL_JOINTS].sort((a,b) => jScore[b] - jScore[a])[0];
    const dirPool = DIR_POOLS[splitJoint(winJ).direction];
    const jSet = new Set(JOINT_POOLS[winJ]);
    const r140 = history.slice(0, Math.min(140, history.length));
    const freq = new Array(10).fill(0), gap = new Array(10).fill(r140.length+5), m1 = new Array(10).fill(0), heat = new Array(10).fill(0);
    for (let i = 0; i < r140.length; i++) {
      const d = r140[i].digit; freq[d]++; if (gap[d] > i) gap[d] = i;
      if (i < 16) { const w = (16-i)*.14; heat[d]+=w; if(d>0)heat[d-1]+=w*.35; if(d<9)heat[d+1]+=w*.35; }
      if (i+1 < r140.length && lastD !== null && r140[i+1].digit === lastD) m1[d] += 2.2 * Math.exp(-i/58);
    }
    const f1 = dirPool.filter((d) => d !== lastD && !mD.has(d));
    const f2 = f1.length ? f1 : dirPool.filter((d) => d !== lastD);
    const fin = f2.length ? f2 : dirPool;
    const avg = r140.length ? r140.length/10 : 1;
    const digit = fin.map((d) => ({ d, s: (jSet.has(d)?9.5:0) + dVotes[d]*.68 + m1[d]*2.5 + heat[d]*1.1 + Math.min(20,gap[d])*.68 + Math.max(0,avg-freq[d])*1.3 + ((d*17+hashP(targetPeriod,9))%10)*.03 })).sort((a,b)=>b.s-a.s)[0].d;
    const sig = { targetPeriod, digit, color: getColor(digit), direction: getDir(digit), jointState: getJoint(digit), source };
    saveLock(sig); return sig;
  }

  function makeFallback(nowMs) {
    const cur = getUtcIssue(nowMs), hist = [];
    for (let i = 1; i <= 140; i++) {
      let p; try { p = (BigInt(cur) - BigInt(i)).toString(); } catch { p = String(parseInt(cur,10)-i); }
      hist.push({ period: p, digit: hashP('drk5-1m-'+p+'-res', 0) % 10 });
    }
    return { currentIssue: cur, endTime: getUtcEnd(nowMs), history: hist };
  }
  async function fetchJson(url, ms) {
    const ctl = new AbortController(), tid = setTimeout(() => ctl.abort(), ms);
    try { const r = await fetch(url+(url.includes('?')?'&':'?')+'ts='+Date.now(), { signal: ctl.signal, cache:'no-store' }); return r.ok ? await r.json() : null; }
    catch { return null; } finally { clearTimeout(tid); }
  }
  function parseH(raw) {
    const arr = raw?.data?.list || raw?.list || (Array.isArray(raw) ? raw : []), out = [];
    for (const it of arr) { const p = String(it?.issueNumber||it?.issue||'').trim(), n = parseInt(it?.number??it?.num,10); if(p&&!Number.isNaN(n)&&n>=0&&n<=9) out.push({period:p,digit:n}); }
    return out;
  }
  async function syncLive() {
    const [tR, arR, hR] = await Promise.all([fetchJson(API_1M_TIMER,3500), fetchJson(API_1M_AR,3500), fetchJson(API_1M_500,4000)]);
    const map = new Map(); [...parseH(arR), ...parseH(hR)].forEach((h) => { if (!map.has(h.period)) map.set(h.period, h.digit); });
    const history = Array.from(map.entries()).map(([period,digit])=>({period,digit})).sort((a,b)=>compareP(b.period,a.period));
    const curRaw = String(tR?.current?.issueNumber||'').trim(), endRaw = Number(tR?.current?.endTime||0);
    if (history.length >= 6) {
      const base = curRaw && compareP(curRaw, history[0].period) > 0 ? curRaw : nextIssue(history[0].period);
      return { currentIssue: base, endTime: endRaw > Date.now() ? endRaw : getUtcEnd(Date.now()), lockedSignal: computeSignal(base, history, 'live') };
    }
    const fb = makeFallback(Date.now());
    return { currentIssue: fb.currentIssue, endTime: fb.endTime, lockedSignal: computeSignal(fb.currentIssue, fb.history, 'local') };
  }

  document.getElementById('clubViewportFrame').src = SITE_URL;
  document.getElementById('hudFrameImg').src = FRAME_DATA;
  document.getElementById('wingL').src = WING_DATA;
  document.getElementById('wingR').src = WING_DATA;
  document.getElementById('orbImg').src = ORB_DATA;

  const orbBtn = document.getElementById('orbBtn'), hudWrap = document.getElementById('hudWrap'), hudBox = document.getElementById('hudBox');
  const periodTxt = document.getElementById('periodTxt'), heroSlot = document.getElementById('heroSlot');
  const refreshBtn = document.getElementById('refreshBtn'), refreshTxt = document.getElementById('refreshTxt'), minBtn = document.getElementById('minBtn');
  const flashBurst = document.getElementById('flashBurst'), portalCanvas = document.getElementById('portalFxCanvas'), magicCanvas = document.getElementById('magicCanvas');

  const fb0 = makeFallback(Date.now());
  const loginBox = document.getElementById('loginBox'), passInput = document.getElementById('passInput'), lockBadge = document.getElementById('lockBadge');
  let readySignal = computeSignal(fb0.currentIssue, fb0.history, 'local');
  let shownSignal = readySignal, pendingSignal = null, isOpen = false, isUnlocked = false, isGenerating = false, safetyTimer = null, periodEnd = fb0.endTime;

  function renderShown(sig) {
    periodTxt.textContent = 'P·' + short3(sig.targetPeriod);
    const th = THEMES[sig.digit] || THEMES[0];
    document.getElementById('hexPoly').setAttribute('stroke', th.ice);
    document.getElementById('hexDotB').setAttribute('fill', th.fl);
    document.getElementById('heroHalo').style.background = 'radial-gradient(circle, rgba(255,255,255,.44) 0%, ' + th.ai + ' 36%, ' + th.ao + ' 66%, transparent 82%)';
    document.getElementById('rip1').style.borderColor = th.ice; document.getElementById('rip1').style.boxShadow = '0 0 12px ' + th.ai;
    document.getElementById('rip2').style.borderColor = th.fl; document.getElementById('rip2').style.boxShadow = '0 0 12px ' + th.ao;
    const dStr = String(sig.digit);
    document.getElementById('dgClipTxt').textContent = dStr;
    document.getElementById('dgShadow').textContent = dStr;
    document.getElementById('dgRimTxt').textContent = dStr;
    document.getElementById('heroDigitSvg').setAttribute('aria-label', 'Signal number ' + dStr);
    const hasNew = readySignal.targetPeriod !== shownSignal.targetPeriod;
    refreshTxt.textContent = isGenerating ? 'FORGING' : 'REFRESH';
    refreshTxt.className = isGenerating ? 'scan' : hasNew ? 'ready' : '';
  }

  const pCtx = portalCanvas.getContext('2d'), bpList = [];
  function resizePortal() { const dpr = Math.min(window.devicePixelRatio||1,2); portalCanvas.width = window.innerWidth*dpr; portalCanvas.height = window.innerHeight*dpr; pCtx.setTransform(dpr,0,0,dpr,0,0); }
  resizePortal(); window.addEventListener('resize', resizePortal);
  function triggerBurst() {
    const r = hudBox.getBoundingClientRect(), cx = r.width ? r.left+r.width*.5 : window.innerWidth*.5, cy = r.height ? r.top+r.height*.658 : window.innerHeight*.44;
    const cols = ['#fff','#fef08a','#fb923c','#f97316','#7dd3fc','#38bdf8'];
    for (let i = 0; i < 34; i++) { const a = Math.PI*2*i/34+(Math.random()-.5)*.2, sp = 2.6+Math.random()*6.4; bpList.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s:2.3+Math.random()*3,l:0,ml:26+Math.random()*18,c:cols[i%cols.length]}); }
  }
  (function pLoop() {
    requestAnimationFrame(pLoop); pCtx.clearRect(0,0,window.innerWidth,window.innerHeight);
    for (let i=bpList.length-1;i>=0;i--){ const p=bpList[i]; p.l++; p.x+=p.vx; p.y+=p.vy; p.vx*=.94; p.vy*=.94; const pct=p.l/p.ml; if(pct>=1){bpList.splice(i,1);continue;} pCtx.save(); pCtx.globalAlpha=1-pct; pCtx.fillStyle=p.c; pCtx.translate(p.x,p.y); pCtx.rotate(Math.atan2(p.vy,p.vx)); pCtx.beginPath(); pCtx.moveTo(p.s*2,0); pCtx.lineTo(0,p.s*.5); pCtx.lineTo(-p.s,0); pCtx.lineTo(0,-p.s*.5); pCtx.closePath(); pCtx.fill(); pCtx.restore(); }
  })();

  const mCtx = magicCanvas.getContext('2d');
  let CW=554, CH=332, B=252, mT=0, ritualActive=false, ritualStart=0, burstFired=false, steamHit=false, afterglowUntil=0;
  const pts = [];
  const octPts = [[.31,.11],[.69,.11],[.9,.32],[.9,.71],[.69,.91],[.31,.91],[.1,.71],[.1,.32]];
  const bx = (u) => (.6 + u) * B;
  const by = (v) => (.16 + v) * B;
  function sampleOct(sRaw) {
    const s = ((sRaw % 1) + 1) % 1, idf = s * octPts.length, i0 = Math.floor(idf) % octPts.length, i1 = (i0 + 1) % octPts.length, f = idf - Math.floor(idf);
    return [bx(octPts[i0][0] + (octPts[i1][0]-octPts[i0][0])*f), by(octPts[i0][1] + (octPts[i1][1]-octPts[i0][1])*f)];
  }
  function resizeMagic() {
    const r = magicCanvas.getBoundingClientRect();
    CW = Math.max(200, r.width || 554); CH = Math.max(120, r.height || 332); B = CW / 2.2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    magicCanvas.width = Math.floor(CW * dpr); magicCanvas.height = Math.floor(CH * dpr);
    mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function onLockBurst() {
    if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = null; }
    if (pendingSignal) { shownSignal = pendingSignal; pendingSignal = null; }
    isGenerating = false; hudBox.classList.remove('forging'); heroSlot.classList.remove('hidden');
    heroSlot.style.animation = 'none'; void heroSlot.offsetWidth; heroSlot.style.animation = '';
    renderShown(shownSignal);
    hudBox.classList.remove('impact'); void hudBox.offsetWidth; hudBox.classList.add('impact');
    flashBurst.classList.remove('play'); void flashBurst.offsetWidth; flashBurst.classList.add('play');
    triggerBurst();
  }
  function animeTongue(x,y,w,h,tilt,a,ph) {
    const sw = Math.sin(mT*14+ph)*w*.45;
    mCtx.save(); mCtx.translate(x,y); mCtx.rotate(tilt); mCtx.globalAlpha=a; mCtx.globalCompositeOperation='lighter';
    const g1=mCtx.createLinearGradient(0,0,0,-h); g1.addColorStop(0,'rgba(234,88,12,.95)'); g1.addColorStop(.5,'rgba(249,115,22,.92)'); g1.addColorStop(1,'rgba(251,146,60,.08)');
    mCtx.fillStyle=g1; mCtx.beginPath(); mCtx.moveTo(-w*.5,0); mCtx.quadraticCurveTo(-w*.62,-h*.46,sw,-h); mCtx.quadraticCurveTo(w*.62,-h*.46,w*.5,0); mCtx.closePath(); mCtx.fill();
    const g2=mCtx.createLinearGradient(0,0,0,-h*.72); g2.addColorStop(0,'rgba(255,255,240,.96)'); g2.addColorStop(.42,'rgba(254,240,138,.94)'); g2.addColorStop(1,'rgba(251,191,36,.08)');
    mCtx.fillStyle=g2; mCtx.beginPath(); mCtx.moveTo(-w*.28,0); mCtx.quadraticCurveTo(-w*.34,-h*.34,sw*.58,-h*.72); mCtx.quadraticCurveTo(w*.34,-h*.34,w*.28,0); mCtx.closePath(); mCtx.fill();
    mCtx.restore();
  }
  function firePuff(x,y,r,heat,a) {
    const g=mCtx.createRadialGradient(x,y-r*.14,r*.08,x,y,r);
    if (heat>.7){ g.addColorStop(0,'rgba(255,255,245,'+a+')'); g.addColorStop(.32,'rgba(254,240,138,'+(a*.94)+')'); g.addColorStop(.66,'rgba(249,115,22,'+(a*.72)+')'); g.addColorStop(1,'rgba(234,88,12,0)'); }
    else { g.addColorStop(0,'rgba(254,215,170,'+(a*.85)+')'); g.addColorStop(.4,'rgba(249,115,22,'+(a*.78)+')'); g.addColorStop(.75,'rgba(194,65,12,'+(a*.42)+')'); g.addColorStop(1,'rgba(124,45,18,0)'); }
    mCtx.fillStyle=g; mCtx.beginPath(); mCtx.arc(x,y,r,0,Math.PI*2); mCtx.fill();
  }
  function drawL(x1,y1,x2,y2,segs,jit,col,a,w) {
    mCtx.save(); mCtx.globalCompositeOperation='lighter'; mCtx.globalAlpha=a; mCtx.strokeStyle=col; mCtx.lineWidth=w; mCtx.lineCap='round';
    mCtx.beginPath(); mCtx.moveTo(x1,y1); for(let i=1;i<segs;i++){ const u=i/segs; mCtx.lineTo(x1+(x2-x1)*u+(Math.random()-.5)*jit, y1+(y2-y1)*u+(Math.random()-.5)*jit); } mCtx.lineTo(x2,y2); mCtx.stroke(); mCtx.restore();
  }
  function drawSpike(cx,cy,ang,ir,len,hw,a) { mCtx.save(); mCtx.translate(cx,cy); mCtx.rotate(ang); mCtx.globalAlpha=a; const g=mCtx.createLinearGradient(ir,0,ir+len,0); g.addColorStop(0,'rgba(255,255,255,.96)'); g.addColorStop(.45,'rgba(125,211,252,.88)'); g.addColorStop(1,'rgba(56,189,248,.14)'); mCtx.fillStyle=g; mCtx.strokeStyle='rgba(224,247,255,.95)'; mCtx.lineWidth=1; mCtx.beginPath(); mCtx.moveTo(ir,-hw); mCtx.lineTo(ir+len,0); mCtx.lineTo(ir,hw); mCtx.closePath(); mCtx.fill(); mCtx.stroke(); mCtx.restore(); }
  function drawHex(cx,cy,r,rot,stroke,fill,a,lw) { mCtx.save(); mCtx.translate(cx,cy); mCtx.rotate(rot); mCtx.globalAlpha=a; mCtx.beginPath(); for(let i=0;i<6;i++){ const an=Math.PI/3*i; i?mCtx.lineTo(Math.cos(an)*r,Math.sin(an)*r):mCtx.moveTo(Math.cos(an)*r,Math.sin(an)*r); } mCtx.closePath(); mCtx.fillStyle=fill; mCtx.fill(); mCtx.strokeStyle=stroke; mCtx.lineWidth=lw; mCtx.stroke(); mCtx.restore(); }
  function drawForge(cx,cy,mode,a,sc) {
    const dig = String((isGenerating ? readySignal : shownSignal).digit), fs = Math.round(B * .215);
    mCtx.save(); mCtx.translate(cx, cy + fs*.04); mCtx.scale(sc, sc); mCtx.globalAlpha=a;
    mCtx.font = '900 ' + fs + 'px Outfit,system-ui,sans-serif'; mCtx.textAlign='center'; mCtx.textBaseline='middle';
    const g = mCtx.createLinearGradient(0,-fs*.5,0,fs*.5);
    if (mode === 'ice') { mCtx.shadowColor='#38bdf8'; mCtx.shadowBlur=24; g.addColorStop(0,'#fff'); g.addColorStop(.45,'#bae6fd'); g.addColorStop(.85,'#38bdf8'); g.addColorStop(1,'#818cf8'); mCtx.fillStyle=g; mCtx.fillText(dig,0,0); mCtx.strokeStyle='#e0f7ff'; mCtx.lineWidth=2; mCtx.strokeText(dig,0,0); }
    else if (mode === 'melting') { mCtx.shadowColor='#fb923c'; mCtx.shadowBlur=22; g.addColorStop(0,'#e0f7ff'); g.addColorStop(.4,'#fde68a'); g.addColorStop(.8,'#fb923c'); g.addColorStop(1,'#ea580c'); mCtx.fillStyle=g; mCtx.fillText(dig,0,0); mCtx.strokeStyle='#fff7ed'; mCtx.lineWidth=1.8; mCtx.strokeText(dig,0,0); }
    else { mCtx.shadowColor='#f97316'; mCtx.shadowBlur=28; g.addColorStop(0,'#fff'); g.addColorStop(.32,'#fef08a'); g.addColorStop(.7,'#fb923c'); g.addColorStop(1,'#dc2626'); mCtx.fillStyle=g; mCtx.fillText(dig,0,0); mCtx.strokeStyle='#fffbeb'; mCtx.lineWidth=2; mCtx.strokeText(dig,0,0); }
    mCtx.restore();
  }
  function drawWave(sx,sy,ex,ey,p,side) {
    const u = 1 - Math.pow(1 - Math.max(0,Math.min(1,p)), 2.2);
    const ctrlX=(sx+ex)*.5+side*B*.08, ctrlY=Math.min(sy,ey)-B*.14;
    const x=(1-u)*(1-u)*sx+2*(1-u)*u*ctrlX+u*u*ex, y=(1-u)*(1-u)*sy+2*(1-u)*u*ctrlY+u*u*ey;
    const ang=Math.atan2(ey-sy,ex-sx), r=B*(.095+p*.05);
    mCtx.save(); mCtx.translate(x,y); mCtx.rotate(ang); mCtx.globalCompositeOperation='lighter'; mCtx.globalAlpha=Math.sin(p*Math.PI)*.98;
    const cg=mCtx.createRadialGradient(-r*.25,0,2,0,0,r*1.25); cg.addColorStop(0,'#fff'); cg.addColorStop(.28,'#fef08a'); cg.addColorStop(.62,'rgba(249,115,22,.88)'); cg.addColorStop(1,'rgba(234,88,12,0)');
    mCtx.fillStyle=cg; mCtx.beginPath(); mCtx.arc(0,0,r*.95,-Math.PI*.62,Math.PI*.62); mCtx.quadraticCurveTo(-r*.55,0,Math.cos(-Math.PI*.62)*r*.95,Math.sin(-Math.PI*.62)*r*.95); mCtx.fill();
    mCtx.strokeStyle='#fffbeb'; mCtx.lineWidth=2.6; mCtx.beginPath(); mCtx.arc(-r*.14,0,r*.85,-Math.PI*.52,Math.PI*.52); mCtx.stroke(); mCtx.restore();
    if (Math.random()<.92) pts.push({x:x+(Math.random()-.5)*B*.08,y:y+(Math.random()-.5)*B*.08,vx:-side*(1.2+Math.random()*1.8),vy:(Math.random()-.6)*2.2,s:1.8+Math.random()*2.4,l:0,ml:18+Math.random()*14,c:Math.random()<.45?'#fef08a':'#fb923c',k:'ember',r:0,vr:0,tu:Math.random()*6});
  }

  (function mLoop() {
    requestAnimationFrame(mLoop);
    if (!isOpen || document.hidden) return;
    const now = performance.now();
    mT += .052; mCtx.clearRect(0, 0, CW, CH);
    const cx=bx(.5), cy=by(.658), mx=bx(.5), my=by(.308);
    const boost = ritualActive && now-ritualStart>=6100 && now-ritualStart<8200 ? 1.55 : 1;

    // Live burning flames ON both anime wings
    const wa=[[-.08,.25,.12],[-.22,.22,-.1],[-.36,.28,-.22],[-.48,.36,-.34],[-.56,.44,-.4]];
    for(let i=0;i<wa.length;i++){
      const [dx,vy,ti]=wa[i], w=B*(.048+(i%2)*.016)*boost, h=B*(.085+(i%3)*.028)*boost*(.85+Math.sin(mT*9+i*1.4)*.22);
      animeTongue(bx(dx),by(vy+Math.sin(mT*3.1)*.018),w,h,ti,.86,i*1.7);
      animeTongue(bx(1-dx),by(vy+Math.sin(mT*3.1)*.018),w,h,-ti,.86,i*1.7+2.5);
    }
    if (Math.random() < (boost>1 ? .72 : .34)) {
      const side=Math.random()<.5?-1:1, dist=.1+Math.random()*.46;
      pts.push({x:bx(side<0?-dist:1+dist),y:by(.24+Math.random()*.22),vx:(Math.random()-.5)*.7+side*.18,vy:-(.75+Math.random()*1.25),s:1.5+Math.random()*1.9,l:0,ml:28+Math.random()*24,c:Math.random()<.48?'#fef08a':'#fb923c',k:'ember',r:0,vr:0,tu:Math.random()*6});
    }
    // Live octagon perimeter chase sparks
    for(let k=0;k<2;k++){
      const [px,py]=sampleOct(mT*.16+k*.5), isF=k===1;
      mCtx.save(); mCtx.globalCompositeOperation='lighter'; const pg=mCtx.createRadialGradient(px,py,.5,px,py,B*.055);
      if(isF){ pg.addColorStop(0,'#fffbeb'); pg.addColorStop(.35,'rgba(251,146,60,.85)'); pg.addColorStop(1,'rgba(234,88,12,0)'); }
      else { pg.addColorStop(0,'#fff'); pg.addColorStop(.35,'rgba(125,211,252,.88)'); pg.addColorStop(1,'rgba(56,189,248,0)'); }
      mCtx.fillStyle=pg; mCtx.beginPath(); mCtx.arc(px,py,B*.055,0,Math.PI*2); mCtx.fill(); mCtx.restore();
    }
    if (!ritualActive && isUnlocked && !isGenerating) {
      if (Math.random() < 0.28) {
        pts.push({x:cx+(Math.random()-.5)*B*.16,y:cy+B*(.04-Math.random()*.11),vx:(Math.random()-.5)*.45,vy:-(.55+Math.random()*.9),s:1.2+Math.random()*1.4,l:0,ml:20+Math.random()*16,c:Math.random()<.5?'#fef08a':'#fb923c',k:'ember',r:0,vr:0,tu:Math.random()*6});
      }
    }
    if (ritualActive) {
      const el = now - ritualStart;
      if (el >= 7480 && !steamHit) { steamHit = true; for(let i=0;i<18;i++){ const a=Math.PI*2*i/18; pts.push({x:cx+Math.cos(a)*B*.05,y:cy+Math.sin(a)*B*.05,vx:Math.cos(a)*(.8+Math.random()*2.2),vy:Math.sin(a)*(.8+Math.random()*2.2)-1,s:B*(.055+Math.random()*.05),l:0,ml:34+Math.random()*18,c:i%2?'rgba(186,230,253,.34)':'rgba(240,249,255,.52)',k:'steam',r:0,vr:0,tu:0}); } }
      if (el >= 8800 && !burstFired) {
        burstFired = true; afterglowUntil = now + 99999999;
        const th = THEMES[(isGenerating?readySignal:shownSignal).digit]||THEMES[0];
        const cols=['#fff','#fef08a','#fb923c','#f97316','#7dd3fc',th.ice];
        for(let i=0;i<46;i++){ const a=Math.PI*2*i/46+(Math.random()-.5)*.18, sp=2.2+Math.random()*6.4; pts.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.4,s:2.2+Math.random()*3.8,l:0,ml:26+Math.random()*20,c:cols[i%6],k:i%3===0?'ice':'ember',r:a,vr:(Math.random()-.5)*.22,tu:Math.random()*6}); }
        for(let f=0;f<18;f++){ const a=Math.PI*2*f/18; pts.push({x:cx+Math.cos(a)*B*.08,y:cy+Math.sin(a)*B*.08,vx:Math.cos(a)*(1.2+Math.random()*2),vy:Math.sin(a)*1.1-1.9-Math.random()*1.6,s:B*(.048+Math.random()*.045),l:0,ml:20+Math.random()*14,c:'',k:'flame',r:0,vr:0,tu:.88}); }
        onLockBurst();
      }
      if (el < 2500) {
        const p1=el/2500, reach=Math.min(1,p1/.36), fo=el>2050?Math.max(0,1-(el-2050)/450):1, endY=my+(cy-my)*reach;
        mCtx.save(); mCtx.globalCompositeOperation='lighter';
        for(const ex of [bx(.468),bx(.532)]){ const eg=mCtx.createRadialGradient(ex,by(.216),1,ex,by(.216),B*.055); eg.addColorStop(0,'#fff'); eg.addColorStop(.35,'#bae6fd'); eg.addColorStop(.75,'rgba(56,189,248,.62)'); eg.addColorStop(1,'rgba(0,0,0,0)'); mCtx.fillStyle=eg; mCtx.beginPath(); mCtx.arc(ex,by(.216),B*.055,0,Math.PI*2); mCtx.fill(); }
        mCtx.restore();
        if(Math.random()<.52){ drawL(bx(.425),by(.02),mx,my,5,8,'#e0f7ff',.62*fo,1.4); drawL(bx(.575),by(.02),mx,my,5,8,'#38bdf8',.62*fo,1.4); }
        mCtx.save(); mCtx.globalCompositeOperation='lighter'; mCtx.globalAlpha=fo;
        const cw=B*.145*reach, bg=mCtx.createLinearGradient(mx,my,mx,endY); bg.addColorStop(0,'rgba(255,255,255,.94)'); bg.addColorStop(.32,'rgba(186,230,253,.88)'); bg.addColorStop(.75,'rgba(56,189,248,.58)'); bg.addColorStop(1,'rgba(14,165,233,.12)');
        mCtx.fillStyle=bg; mCtx.beginPath(); mCtx.moveTo(mx-B*.018,my); mCtx.quadraticCurveTo(mx+Math.sin(mT*14)*5,(my+endY)*.52,mx-cw,endY); mCtx.lineTo(mx+cw,endY); mCtx.quadraticCurveTo(mx-Math.sin(mT*12)*5,(my+endY)*.52,mx+B*.018,my); mCtx.closePath(); mCtx.fill(); mCtx.restore();
        for(let i=0;i<3;i++){ const fr=Math.random(); pts.push({x:mx+(Math.random()-.5)*B*(.04+fr*.2),y:my+fr*(endY-my),vx:(Math.random()-.5)*1.1,vy:1.5+Math.random()*1.8,s:1.5+Math.random()*2,l:0,ml:22+Math.random()*12,c:i%2?'#fff':'#7dd3fc',k:'snow',r:0,vr:0,tu:0}); }
        if(p1>.28){ const fa=Math.min(1,(p1-.28)/.68); drawHex(cx,cy,B*.172,mT*.18,'rgba(224,247,255,.92)','rgba(56,189,248,.22)',fa,2); for(let s=0;s<12;s++){ const a=Math.PI*2*s/12+.12, lg=s%2===0; drawSpike(cx,cy,a,B*.105,B*(lg?.078:.048)*fa,lg?4.4:2.8,.9*fa); } drawForge(cx,cy,'ice',.96,.96+(1-fa)*.06); }
      }
      if (el >= 2500 && el < 6600) {
        const pulse = .9 + Math.sin(mT*2.6)*.08;
        mCtx.save(); mCtx.globalCompositeOperation='lighter';
        const halo=mCtx.createRadialGradient(cx,cy,B*.02,cx,cy,B*.22); halo.addColorStop(0,'rgba(186,230,253,'+(.26*pulse)+')'); halo.addColorStop(.65,'rgba(56,189,248,'+(.18*pulse)+')'); halo.addColorStop(1,'rgba(56,189,248,0)');
        mCtx.fillStyle=halo; mCtx.beginPath(); mCtx.arc(cx,cy,B*.22,0,Math.PI*2); mCtx.fill(); mCtx.restore();
        drawHex(cx,cy,B*.172,mT*.1,'rgba(224,247,255,.95)','rgba(56,189,248,.26)',.96,2.2);
        drawHex(cx,cy,B*.135,-mT*.08+Math.PI/6,'rgba(186,230,253,.72)','rgba(255,255,255,.1)',.8,1.1);
        for(let s=0;s<12;s++){ const a=Math.PI*2*s/12+.12, lg=s%2===0; drawSpike(cx,cy,a,B*.105,B*(lg?.078:.048),lg?4.4:2.8,.92); }
        drawForge(cx,cy,'ice',.98,1);
        if(Math.random()<.35){ const a=Math.random()*Math.PI*2, d=B*(.08+Math.random()*.13); pts.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,vx:(Math.random()-.5)*.35,vy:.35+Math.random()*.55,s:1.4+Math.random()*1.4,l:0,ml:28+Math.random()*16,c:'#e0f7ff',k:'snow',r:0,vr:0,tu:0}); }
      }
      if (el >= 6400 && el < 7700) {
        const p3=(el-6400)/1300;
        if(el<7560){ drawHex(cx,cy,B*.172,mT*.12,'rgba(224,247,255,.94)','rgba(56,189,248,.25)',.95,2.2); for(let s=0;s<12;s++){ const a=Math.PI*2*s/12+.12, lg=s%2===0; drawSpike(cx,cy,a,B*.105,B*(lg?.078:.048),lg?4.4:2.8,.92); } drawForge(cx,cy,'ice',.96,1); }
        const w1=Math.min(1,p3/.65); if(w1>0&&w1<1){ drawWave(bx(-.34),by(.32),cx,cy,w1,-1); drawWave(bx(1.34),by(.32),cx,cy,w1,1); }
        const w2=Math.min(1,Math.max(0,(p3-.3)/.68)); if(w2>0&&w2<1){ drawWave(bx(-.46),by(.42),cx,cy,w2,-1); drawWave(bx(1.46),by(.42),cx,cy,w2,1); }
      }
      if (el >= 7500 && el < 8800) {
        const mp=(el-7500)/1300, left=Math.max(0,1-mp), cr=B*(.172*(.7+.3*left));
        mCtx.save(); mCtx.globalCompositeOperation='lighter'; firePuff(cx,cy,B*(.09+mp*.11),.55+mp*.4,mp*.56); mCtx.restore();
        drawHex(cx,cy,cr,mT*.1,'rgba(224,247,255,'+(.9*left)+')','rgba(125,211,252,'+(.26*left)+')',1,2*left+.4);
        for(let s=0;s<12;s++){ const a=Math.PI*2*s/12+.12, lg=s%2===0; drawSpike(cx,cy,a,B*(.095*(.76+.24*left)),B*(lg?.075:.045)*left,lg?4.2:2.8,.9*left); }
        if(mp>.16) for(let c=0;c<4;c++){ const ca=Math.PI*2*c/4+.38; drawL(cx,cy,cx+Math.cos(ca)*cr*1.15,cy+Math.sin(ca)*cr*1.15,4,5,c%2?'#fef08a':'#fb923c',Math.min(1,(mp-.12)*1.3),1.8); }
        if(Math.random()<.7) pts.push({x:cx+(Math.random()-.5)*cr*1.5,y:cy+cr*.55,vx:(Math.random()-.5)*.45,vy:1.6+Math.random()*1.6,s:2+Math.random()*2,l:0,ml:24+Math.random()*12,c:'#bae6fd',k:'drop',r:0,vr:0,tu:0});
        if(Math.random()<.5) pts.push({x:cx+(Math.random()-.5)*cr*1.3,y:cy-cr*.3,vx:(Math.random()-.5)*.75,vy:-(1.1+Math.random()*1.1),s:B*(.045+Math.random()*.038),l:0,ml:24+Math.random()*12,c:'rgba(240,249,255,.42)',k:'steam',r:0,vr:0,tu:0});
        drawForge(cx,cy,mp<.52?'ice':'melting',.98,1+mp*.05);
      }
      if (el >= 8800) {
        const bp=Math.min(1,(el-8800)/800), a=Math.max(0,1-bp);
        mCtx.save(); mCtx.globalCompositeOperation='lighter'; firePuff(cx,cy,B*(.24+bp*.06),.95,a*.85);
        const wr=B*(.11+bp*.44); mCtx.strokeStyle='rgba(251,146,60,'+(a*.95)+')'; mCtx.lineWidth=3.5*a; mCtx.beginPath(); mCtx.arc(cx,cy,wr,0,Math.PI*2); mCtx.stroke();
        mCtx.strokeStyle='rgba(254,240,138,'+(a*.85)+')'; mCtx.lineWidth=2.2*a; mCtx.beginPath(); mCtx.arc(cx,cy,wr*.76,0,Math.PI*2); mCtx.stroke(); mCtx.restore();
      }
      if (el >= 9600) ritualActive = false;
    }
    for (let i=pts.length-1;i>=0;i--){
      const p=pts[i]; p.l++; p.x+=p.vx+(p.k==='ember'?Math.sin(mT*6+p.tu)*.48:0); p.y+=p.vy; p.r+=p.vr;
      if(p.k==='ice'){p.vx*=.94;p.vy*=.94;} else if(p.k==='flame'){p.s*=.96;} else if(p.k==='drop'){p.vy+=.14;}
      const pct=p.l/p.ml; if(pct>=1){pts.splice(i,1);continue;}
      if(p.k==='flame'){ mCtx.save(); mCtx.globalCompositeOperation='lighter'; firePuff(p.x,p.y,p.s,Math.max(.15,(1-pct)*p.tu),(1-pct)*.88); mCtx.restore(); }
      else if(p.k==='steam'){ mCtx.save(); mCtx.globalAlpha=Math.sin(pct*Math.PI)*.52; const g=mCtx.createRadialGradient(p.x,p.y,1,p.x,p.y,p.s); g.addColorStop(0,p.c); g.addColorStop(1,'rgba(0,0,0,0)'); mCtx.fillStyle=g; mCtx.beginPath(); mCtx.arc(p.x,p.y,p.s,0,Math.PI*2); mCtx.fill(); mCtx.restore(); }
      else if(p.k==='drop'){ mCtx.save(); mCtx.globalAlpha=(1-pct)*.9; mCtx.fillStyle=p.c; mCtx.beginPath(); mCtx.moveTo(p.x,p.y-p.s*1.4); mCtx.quadraticCurveTo(p.x+p.s*.9,p.y+p.s*.4,p.x,p.y+p.s); mCtx.quadraticCurveTo(p.x-p.s*.9,p.y+p.s*.4,p.x,p.y-p.s*1.4); mCtx.closePath(); mCtx.fill(); mCtx.restore(); }
      else if(p.k==='snow'){ mCtx.save(); mCtx.globalCompositeOperation='lighter'; mCtx.globalAlpha=Math.sin(pct*Math.PI)*.86; mCtx.fillStyle=p.c; mCtx.beginPath(); mCtx.arc(p.x,p.y,p.s,0,Math.PI*2); mCtx.fill(); mCtx.restore(); }
      else if(p.k==='ember'){ mCtx.save(); mCtx.globalCompositeOperation='lighter'; mCtx.globalAlpha=1-pct; mCtx.strokeStyle=p.c; mCtx.lineWidth=p.s*.95; mCtx.lineCap='round'; mCtx.beginPath(); mCtx.moveTo(p.x,p.y); mCtx.lineTo(p.x-p.vx*2.5,p.y-p.vy*2.5); mCtx.stroke(); mCtx.restore(); }
      else { mCtx.save(); mCtx.globalCompositeOperation='lighter'; mCtx.globalAlpha=1-pct; mCtx.fillStyle=p.c; mCtx.translate(p.x,p.y); mCtx.rotate(p.r); mCtx.beginPath(); mCtx.moveTo(p.s*1.9,0); mCtx.lineTo(0,p.s*.55); mCtx.lineTo(-p.s*1.15,0); mCtx.lineTo(0,-p.s*.55); mCtx.closePath(); mCtx.fill(); mCtx.restore(); }
    }
  })();

  function startReveal(target) {
    pendingSignal = target; isGenerating = true; hudBox.classList.add('forging'); heroSlot.classList.add('hidden');
    refreshTxt.textContent = 'FORGING'; refreshTxt.className = 'scan';
    ritualActive = true; ritualStart = performance.now(); burstFired = false; steamHit = false;
    resizeMagic(); if (safetyTimer) clearTimeout(safetyTimer); safetyTimer = setTimeout(onLockBurst, 9700);
  }
  async function runSync() {
    try {
      const snap = await syncLive();
      if (snap.endTime > Date.now()) periodEnd = snap.endTime;
      if (!(readySignal.targetPeriod === snap.lockedSignal.targetPeriod && readySignal.source === 'live')) {
        readySignal = snap.lockedSignal; renderShown(shownSignal);
      }
    } catch {}
  }

  function makeDraggable(el, onTap) {
    const defW = Math.min(252, Math.max(202, window.innerWidth - 122));
    let x = el === orbBtn ? 16 : Math.round((window.innerWidth - defW) / 2);
    let y = el === orbBtn ? 92 : Math.max(22, Math.round((window.innerHeight - defW) * 0.28));
    let active = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
    const apply = () => { el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; };
    const clamp = () => { const w = el.offsetWidth||76, h = el.offsetHeight||76; x = Math.min(Math.max(0,x), Math.max(0,window.innerWidth-w)); y = Math.min(Math.max(0,y), Math.max(0,window.innerHeight-h)); apply(); };
    el.addEventListener('pointerdown', (e) => { if(e.target.closest('button, input, a')) return; el.setPointerCapture(e.pointerId); active=true; moved=false; sx=e.clientX; sy=e.clientY; ox=x; oy=y; if(el===hudWrap)hudBox.classList.add('dragging'); });
    el.addEventListener('pointermove', (e) => { if(!active) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.hypot(dx,dy)>5) moved=true; x=ox+dx; y=oy+dy; clamp(); });
    const up = () => { if(!active) return; active=false; if(el===hudWrap)hudBox.classList.remove('dragging'); if(!moved&&onTap) onTap(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); window.addEventListener('resize', clamp);
    return { centerHud: () => { const w = Math.min(252, Math.max(202, window.innerWidth - 122)); x = Math.round((window.innerWidth - w) / 2); y = Math.max(22, Math.round((window.innerHeight - w) * 0.28)); clamp(); }, apply };
  }
  const orbDrag = makeDraggable(orbBtn, () => {
    isOpen = true; orbBtn.style.display = 'none'; hudWrap.classList.add('open');
    hudDrag.centerHud(); resizeMagic();
    if (isUnlocked) { shownSignal = readySignal; renderShown(shownSignal); startReveal(readySignal); }
    runSync();
  });
  const hudDrag = makeDraggable(hudWrap); orbDrag.apply();

  passInput.addEventListener('input', () => {
    if (passInput.value.trim() === 'papa') {
      passInput.value = '';
      isUnlocked = true;
      loginBox.classList.add('hidden');
      lockBadge.classList.add('hidden');
      refreshBtn.classList.remove('hidden');
      shownSignal = readySignal;
      renderShown(shownSignal);
      startReveal(readySignal);
      runSync();
    }
  });

  refreshBtn.addEventListener('click', () => { if (!isUnlocked || isGenerating) return; startReveal(readySignal); runSync(); });
  minBtn.addEventListener('click', () => { if(safetyTimer){clearTimeout(safetyTimer);safetyTimer=null;} ritualActive=false; isGenerating=false; isOpen=false; hudBox.classList.remove('forging'); hudWrap.classList.remove('open'); orbBtn.style.display='flex'; });

  renderShown(shownSignal); runSync();
  setInterval(() => { if (!document.hidden) runSync(); }, 2500);
  setInterval(() => { if (periodEnd - Date.now() <= 0) { periodEnd = getUtcEnd(Date.now()+500); runSync(); } }, 500);
})();
</script>
</body>
</html>`;
}

export async function downloadStandaloneHtmlOnce(): Promise<boolean> {
  if (hasHtmlBeenDownloadedOnce()) return false;

  const [frame, wing, orb] = await Promise.all([
    fetchAsDataUri(CRYSTAL_FRAME_IMG, 'image/png'),
    fetchAsDataUri(REAL_WING_IMG, 'image/png'),
    fetchAsDataUri(BLUE_ORB_IMG, 'image/png'),
  ]);

  const html = buildStandaloneHtml({ frame, wing, orb });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = 'DRAKORIX.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

  markHtmlDownloadedOnce();
  return true;
}

import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  HeartConfettiCanvas,
  HeartConfettiHandle,
  MiniTulipIcon,
  PixelHeartInline,
  PixelTulip,
  SleepingTabbyCat,
  StandingTabbyCat,
  TulipRainBackdrop,
} from './components/PixelArt';

type WindowState = 'open' | 'minimized' | 'closed';

const NO_MESSAGES = [
  'No',
  'Are you sure?',
  'Think again!',
  'Wrong button!',
  'Nice try!',
  'Nope :p',
  'Try Yes!',
];

const DODGE_HINTS = [
  '',
  'The No button got shy...',
  'Careful, it runs fast.',
  'Only one right answer here.',
  'You really tried that again?',
  'It refuses to be clicked.',
  'Okay fine, press Yes already.',
];

export default function App() {
  const [windowState, setWindowState] = useState<WindowState>('open');
  const [accepted, setAccepted] = useState(false);
  const [noClicks, setNoClicks] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);
  const [pendingDodge, setPendingDodge] = useState(false);

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const tulipWrapRef = useRef<HTMLDivElement | null>(null);
  const yesBtnRef = useRef<HTMLButtonElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const confettiRef = useRef<HeartConfettiHandle | null>(null);

  const fireHeartBurst = useCallback((count = 46) => {
    const el = tulipWrapRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      confettiRef.current?.burst(
        rect.left + rect.width / 2,
        rect.top + rect.height * 0.36,
        count
      );
    } else {
      confettiRef.current?.burst(
        window.innerWidth / 2,
        window.innerHeight * 0.4,
        count
      );
    }
  }, []);

  const pickSafeNoPosition = useCallback(() => {
    const body = bodyRef.current;
    const noBtn = noBtnRef.current;
    if (!body || !noBtn) return null;

    const bodyRect = body.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const yesRect = yesBtnRef.current?.getBoundingClientRect() ?? null;
    const tulipRect = tulipWrapRef.current?.getBoundingClientRect() ?? null;

    const pad = 12;
    const btnW = btnRect.width;
    const btnH = btnRect.height;

    const minX = pad;
    const maxX = Math.max(pad, bodyRect.width - btnW - pad);
    const minY = pad;
    const maxY = Math.max(pad, bodyRect.height - btnH - pad);

    const overlaps = (
      ax: number,
      ay: number,
      aw: number,
      ah: number,
      rect: DOMRect | null,
      margin: number
    ) => {
      if (!rect) return false;
      const bx = rect.left - bodyRect.left - margin;
      const by = rect.top - bodyRect.top - margin;
      const bw = rect.width + margin * 2;
      const bh = rect.height + margin * 2;
      return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    };

    const prevX = noPos?.x ?? btnRect.left - bodyRect.left;
    const prevY = noPos?.y ?? btnRect.top - bodyRect.top;

    let best: { x: number; y: number } | null = null;
    let bestScore = -1;

    for (let i = 0; i < 42; i++) {
      const cx = minX + Math.random() * (maxX - minX);
      const cy = minY + Math.random() * (maxY - minY);

      const hitsYes = overlaps(cx, cy, btnW, btnH, yesRect, 10);
      const hitsTulip = overlaps(cx, cy, btnW, btnH, tulipRect, 4);
      const dist = Math.hypot(cx - prevX, cy - prevY);

      // Strongly prefer spots that avoid Yes, avoid the tulip face, and actually jump far
      let score = dist;
      if (hitsYes) score -= 500;
      if (hitsTulip) score -= 220;

      if (score > bestScore) {
        bestScore = score;
        best = { x: Math.round(cx), y: Math.round(cy) };
      }
      if (!hitsYes && !hitsTulip && dist > 90) {
        return { x: Math.round(cx), y: Math.round(cy) };
      }
    }

    return best ?? { x: Math.round(minX), y: Math.round(minY) };
  }, [noPos]);

  // After the No label changes and updates width, calculate a non-clipping random spot
  useLayoutEffect(() => {
    if (!pendingDodge) return;
    const next = pickSafeNoPosition();
    if (next) {
      setNoPos(next);
    }
    setPendingDodge(false);
  }, [pendingDodge, noClicks, pickSafeNoPosition]);

  // Keep the dodging No button safely inside the window on resize / orientation change
  useEffect(() => {
    const clampOnResize = () => {
      if (!noPos || !bodyRef.current || !noBtnRef.current) return;
      const bodyRect = bodyRef.current.getBoundingClientRect();
      const btnRect = noBtnRef.current.getBoundingClientRect();
      const pad = 12;
      const maxX = Math.max(pad, bodyRect.width - btnRect.width - pad);
      const maxY = Math.max(pad, bodyRect.height - btnRect.height - pad);
      const clampedX = Math.min(Math.max(pad, noPos.x), maxX);
      const clampedY = Math.min(Math.max(pad, noPos.y), maxY);
      if (clampedX !== noPos.x || clampedY !== noPos.y) {
        setNoPos({ x: Math.round(clampedX), y: Math.round(clampedY) });
      }
    };
    window.addEventListener('resize', clampOnResize);
    return () => window.removeEventListener('resize', clampOnResize);
  }, [noPos]);

  const handleNo = () => {
    setNoClicks((c) => c + 1);
    setPendingDodge(true);
  };

  const handleYes = () => {
    setAccepted(true);
    setNoPos(null);
    fireHeartBurst(56);
    window.setTimeout(() => {
      fireHeartBurst(28);
    }, 280);
  };

  const handleTulipTap = () => {
    fireHeartBurst(accepted ? 32 : 14);
  };

  const handleCatTap = (x: number, y: number, count = 8) => {
    confettiRef.current?.burst(x, y, count);
  };

  const handleReplay = () => {
    setAccepted(false);
    setNoClicks(0);
    setNoPos(null);
    setPendingDodge(false);
  };

  const noLabel =
    noClicks === 0
      ? NO_MESSAGES[0]
      : NO_MESSAGES[1 + ((noClicks - 1) % (NO_MESSAGES.length - 1))];

  const hintText =
    noClicks === 0
      ? ''
      : DODGE_HINTS[Math.min(noClicks, DODGE_HINTS.length - 1)];

  const yesScale = Math.min(1 + noClicks * 0.03, 1.12);

  return (
    <main className="pastel-grid-bg relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden p-4 select-none">
      {/* Gentle falling pixel tulip raindrop background */}
      <TulipRainBackdrop happy={accepted} />

      {/* Pixel heart confetti canvas */}
      <HeartConfettiCanvas ref={confettiRef} />

      {/* Closed state: cute reopenable desktop shortcut */}
      {windowState === 'closed' && (
        <button
          type="button"
          onClick={() => setWindowState('open')}
          className="relative z-10 animate-window-pop flex flex-col items-center gap-3 p-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1f27]"
          style={{
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <span className="pixel-window flex h-24 w-24 items-center justify-center bg-[#faf8f5]">
            <MiniTulipIcon className="w-14 h-14" />
          </span>
          <span className="font-script text-[21px] leading-none text-[#2e1f27] bg-[#fff5f7] px-3 py-1.5 border-2 border-[#2e1f27]">
            tulip.exe
          </span>
          <span className="font-script text-[18px] leading-none text-[#6d505d]">
            tap to reopen
          </span>
        </button>
      )}

      {/* Open retro flat-exe window */}
      {windowState === 'open' && (
        <section
          aria-label="tulip.exe interactive mini-app"
          className="relative z-10 pixel-window animate-window-pop flex w-full max-w-[380px] flex-col bg-[#faf8f5]"
        >
          {/* Classic minimalist title bar */}
          <header className="flex h-[48px] shrink-0 items-center justify-between border-b-[3px] border-[#2e1f27] bg-[#ffd6e0] px-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <MiniTulipIcon className="w-5 h-5" />
              <span className="font-script text-[22px] leading-none text-[#2e1f27] whitespace-nowrap truncate pt-0.5">
                tulip.exe
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="Minimize window"
                onClick={() => setWindowState('minimized')}
                className="pixel-ctrl flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center bg-[#faf8f5] hover:bg-[#fff0f4] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e1f27]"
              >
                <span
                  aria-hidden="true"
                  className="block h-[3px] w-[12px] translate-y-[4px] bg-[#2e1f27]"
                />
              </button>
              <button
                type="button"
                aria-label="Close window"
                onClick={() => setWindowState('closed')}
                className="pixel-ctrl flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center bg-[#faf8f5] hover:bg-[#ff9eb5] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e1f27]"
              >
                <svg
                  viewBox="0 0 7 7"
                  className="pixel-art h-3.5 w-3.5"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  <rect x="0" y="0" width="1" height="1" fill="#2e1f27" />
                  <rect x="1" y="1" width="1" height="1" fill="#2e1f27" />
                  <rect x="2" y="2" width="1" height="1" fill="#2e1f27" />
                  <rect x="3" y="3" width="1" height="1" fill="#2e1f27" />
                  <rect x="4" y="4" width="1" height="1" fill="#2e1f27" />
                  <rect x="5" y="5" width="1" height="1" fill="#2e1f27" />
                  <rect x="6" y="6" width="1" height="1" fill="#2e1f27" />
                  <rect x="6" y="0" width="1" height="1" fill="#2e1f27" />
                  <rect x="5" y="1" width="1" height="1" fill="#2e1f27" />
                  <rect x="4" y="2" width="1" height="1" fill="#2e1f27" />
                  <rect x="2" y="4" width="1" height="1" fill="#2e1f27" />
                  <rect x="1" y="5" width="1" height="1" fill="#2e1f27" />
                  <rect x="0" y="6" width="1" height="1" fill="#2e1f27" />
                </svg>
              </button>
            </div>
          </header>

          {/* Main window body */}
          <div
            ref={bodyRef}
            className="relative flex min-h-[420px] sm:min-h-[462px] flex-col items-center justify-between px-5 pt-5 pb-6 overflow-hidden"
          >
            {/* Subtle retro inner corner notches */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 bg-[#ebd2da]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 bg-[#ebd2da]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 bg-[#ebd2da]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 h-1.5 w-1.5 bg-[#ebd2da]"
            />

            {/* 1. Pixel Tulip Bouquet flanked snugly by two animated orange tabby cats */}
            <div className="relative z-10 flex w-full flex-col items-center">
              <div className="relative flex h-[186px] sm:h-[208px] w-full max-w-[306px] items-end justify-center">
                {/* Center bouquet sprite */}
                <div
                  ref={tulipWrapRef}
                  className="relative z-10 flex items-end justify-center"
                >
                  <PixelTulip happy={accepted} onTap={handleTulipTap} />
                </div>

                {/* Left sleeping orange tabby tucked beneath left side blooms */}
                <div className="absolute bottom-0 left-[6px] sm:left-[12px] z-20">
                  <SleepingTabbyCat
                    happy={accepted}
                    onTap={(x, y) => handleCatTap(x, y, 7)}
                  />
                </div>

                {/* Right standing & meowing orange tabby tucked beneath right side blooms */}
                <div className="absolute bottom-0 right-[6px] sm:right-[12px] z-20">
                  <StandingTabbyCat
                    happy={accepted}
                    onTap={(x, y) => handleCatTap(x, y, 12)}
                  />
                </div>
              </div>

              {/* Cozy pixel shelf/ground line grounding bouquet stems and cats */}
              <div
                aria-hidden="true"
                className="relative flex w-full max-w-[306px] items-center justify-center"
              >
                <div className="h-[3px] w-full bg-[#2e1f27]" />
                <div className="absolute top-[3px] h-[4px] w-full bg-[#ead0d8]" />
              </div>
            </div>

            {/* 2. Message Text */}
            <div className="relative z-10 mt-3 mb-4 flex flex-col items-center text-center">
              {!accepted ? (
                <>
                  <h1 className="romantic-headline text-[38px] sm:text-[43px] leading-[1.18] tracking-[0.01em] text-[#3a1a28] [text-wrap:balance] px-1">
                    Can I be your boyfriend?
                  </h1>
                  <p className="font-script text-[20px] sm:text-[22px] leading-snug text-[#785263] min-h-[26px] mt-1">
                    {hintText}
                  </p>
                </>
              ) : (
                <div className="animate-msg-pop flex flex-col items-center gap-1.5">
                  <h1 className="romantic-headline-rose text-[35px] sm:text-[40px] leading-[1.18] text-[#c72c52] [text-wrap:balance] px-1">
                    Yay! Best decision ever!{' '}
                    <PixelHeartInline className="w-[18px] h-[18px] -translate-y-[3px]" />
                  </h1>
                  <p className="font-script text-[20px] sm:text-[22px] leading-snug text-[#6b4857]">
                    tap the bouquet for more hearts
                  </p>
                </div>
              )}
            </div>

            {/* 3. Interactive Buttons (hidden when accepted) */}
            {!accepted ? (
              <div className="relative z-20 flex min-h-[54px] w-full items-center justify-center gap-3.5">
                <button
                  ref={yesBtnRef}
                  type="button"
                  onClick={handleYes}
                  style={{ '--yes-scale': yesScale } as CSSProperties}
                  className="pixel-btn pixel-btn-yes font-script min-h-[48px] min-w-[118px] px-6 py-2 text-[25px] leading-none text-[#1e3520] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1f27]"
                >
                  Yes
                </button>

                {/* Placeholder keeps Yes centered cleanly once No jumps out of flow */}
                {noPos === null && (
                  <button
                    ref={noBtnRef}
                    type="button"
                    onClick={handleNo}
                    className="pixel-btn pixel-btn-no font-script min-h-[48px] min-w-[118px] px-6 py-2 text-[25px] leading-none text-[#4d3540] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1f27]"
                  >
                    {noLabel}
                  </button>
                )}
              </div>
            ) : (
              <div className="relative z-10 flex min-h-[54px] items-center justify-center">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="font-script text-[22px] text-[#785263] underline underline-offset-4 decoration-1 hover:text-[#2e1f27] min-h-[44px] px-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e1f27]"
                  style={{
                    touchAction: 'manipulation',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  ask again
                </button>
              </div>
            )}

            {/* Escaped floating No button constrained inside window body */}
            {!accepted && noPos !== null && (
              <button
                ref={noBtnRef}
                type="button"
                onClick={handleNo}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  transform: `translate3d(${noPos.x}px, ${noPos.y}px, 0)`,
                  transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                  zIndex: 30,
                }}
                className="pixel-btn pixel-btn-no font-script min-h-[48px] px-5 py-2 text-[23px] sm:text-[25px] leading-none text-[#4d3540] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1f27]"
              >
                {noLabel}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Minimized state: flat taskbar button to restore */}
      {windowState === 'minimized' && (
        <div className="fixed inset-x-0 bottom-6 z-10 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setWindowState('open')}
            className="pixel-window animate-window-pop flex min-h-[52px] items-center gap-3 bg-[#ffd6e0] px-5 py-2.5 cursor-pointer hover:bg-[#ffc6d5] active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1f27]"
            style={{
              touchAction: 'manipulation',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <MiniTulipIcon className="w-6 h-6" />
            <span className="font-script text-[22px] leading-none text-[#2e1f27] whitespace-nowrap pt-0.5">
              tulip.exe
            </span>
            <span className="font-script text-[18px] leading-none text-[#5c3f4c] whitespace-nowrap">
              restore
            </span>
          </button>
        </div>
      )}
    </main>
  );
}

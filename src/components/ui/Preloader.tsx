import { useState, useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@motion/motion-preferences';
import FuzzyText from './FuzzyText';

type Phase = 'counting' | 'welcome' | 'revealing' | 'done';

const PRELOADER_SESSION_KEY = 'hr-preloader-seen';

function hasSeenPreloader() {
  try {
    return window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function markPreloaderSeen() {
  try {
    window.sessionStorage.setItem(PRELOADER_SESSION_KEY, 'true');
  } catch {
    return;
  }
}

function dispatchPreloaderDone() {
  markPreloaderSeen();
  document.documentElement.dataset.preloaderDone = 'true';
  window.dispatchEvent(new CustomEvent('hr:preloader-done'));
}

export default function Preloader() {
  const [phase, setPhase] = useState<Phase>('counting');
  const [count, setCount] = useState(0);
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [wipeOrigin, setWipeOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    try {
      if (localStorage.getItem('hr-lang') === 'en') setLang('en');
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    if (!hasSeenPreloader()) return;
    document.body.style.overflow = '';
    setPhase('done');
    dispatchPreloaderDone();
  }, []);

  useEffect(() => {
    if (phase !== 'done' || document.documentElement.dataset.preloaderDone === 'true') return;
    dispatchPreloaderDone();
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'counting') return;

    let pageLoaded =
      document.readyState === 'complete' || document.documentElement.dataset.pageLoaded === 'true';
    let fontsReady = document.fonts?.status === 'loaded';
    const hasStatueScene = Boolean(document.querySelector('[data-statue-figure]'));
    const shouldWaitForStatue =
      window.matchMedia('(min-width: 1280px)').matches && !prefersReducedMotion();
    let statueReady =
      document.documentElement.dataset.statueReady === 'true' ||
      !hasStatueScene ||
      !shouldWaitForStatue;
    if (!hasStatueScene || !shouldWaitForStatue) {
      document.documentElement.dataset.statueReady = 'true';
      document.documentElement.dataset.statueStatus = 'skipped';
    }
    let frame = 0;
    const startedAt = performance.now();
    const compactViewport = window.matchMedia('(max-width: 1279px), (hover: none)').matches;
    const minimumDuration = prefersReducedMotion() ? 600 : compactViewport ? 1600 : 4200;

    const onPageLoaded = () => {
      pageLoaded = true;
      document.documentElement.dataset.pageLoaded = 'true';
    };
    const onStatueReady = () => {
      statueReady = true;
    };

    const fontsFallback = window.setTimeout(() => {
      fontsReady = true;
    }, 2500);

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        fontsReady = true;
        window.clearTimeout(fontsFallback);
      });
    }

    if (document.readyState === 'complete') {
      onPageLoaded();
    } else {
      window.addEventListener('load', onPageLoaded, { once: true });
    }
    window.addEventListener('hr:statue-ready', onStatueReady, { once: true });

    const completionFallback = window.setTimeout(() => {
      pageLoaded = true;
      fontsReady = true;
      statueReady = true;
    }, 7000);

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const baseProgress = Math.min(elapsed / minimumDuration, 1);
      const easedProgress = 1 - Math.pow(1 - baseProgress, 2.2);
      const canComplete = pageLoaded && fontsReady && statueReady;
      const maxAllowed = canComplete ? 100 : 96;
      const nextCount = Math.min(Math.floor(easedProgress * 100), maxAllowed);

      setCount(nextCount);

      if (nextCount >= 100 && canComplete) {
        setTimeout(() => setPhase('welcome'), 450);
        return;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(fontsFallback);
      window.clearTimeout(completionFallback);
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', onPageLoaded);
      window.removeEventListener('hr:statue-ready', onStatueReady);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'welcome') return;
    if (!window.matchMedia('(max-width: 1279px), (hover: none)').matches) return;

    const autoReveal = window.setTimeout(() => setPhase('revealing'), 900);
    return () => window.clearTimeout(autoReveal);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'revealing') return;

    const startHero = setTimeout(() => {
      document.body.style.overflow = '';
      dispatchPreloaderDone();
    }, 520);
    const completeReveal = setTimeout(() => {
      setPhase('done');
    }, 980);

    return () => {
      clearTimeout(startHero);
      clearTimeout(completeReveal);
    };
  }, [phase]);

  if (phase === 'done') return null;

  const loadingText = lang === 'en' ? 'LOADING' : 'CARGANDO';
  const welcomeLines =
    lang === 'en' ? ['READY FOR', 'HYPERREALITY?'] : ['LA REALIDAD', 'YA NO BASTA!'];
  const welcomeText = welcomeLines.join(' ');
  const enterText = lang === 'en' ? 'Enter' : 'Entrar';
  const marqueeText =
    lang === 'en'
      ? '3D and Augmented Reality Experiences for your Brand'
      : 'Experiencias 3D y Realidad Aumentada para tu Marca';

  const showLoading = phase === 'counting';
  const showWelcome = phase === 'welcome' || phase === 'revealing';
  const reduceMotion = prefersReducedMotion();
  const progressWidth = `${showWelcome ? 100 : count}%`;
  const loadingContent = (
    <>
      <span className="preloader-loading-label text-[clamp(1.45rem,2.4vw,2.6rem)] font-semibold uppercase leading-none tracking-[0.14em]">
        {loadingText}
      </span>
      <span className="preloader-loading-count text-[clamp(1.45rem,2.4vw,2.6rem)] font-semibold leading-none tabular-nums">
        {`${count}%`}
      </span>
    </>
  );

  const startReveal = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      setWipeOrigin({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }
    setPhase('revealing');
  };

  return (
    <div
      className={[
        'preloader-root fixed inset-0 z-[9999] flex items-center justify-center bg-background text-foreground font-sans',
        'overflow-hidden',
      ].join(' ')}
      style={{ fontFamily: 'var(--font-family-project)' }}
    >
      <div
        className={[
          'pointer-events-none fixed z-[1] h-[160vmax] w-[160vmax] rounded-full bg-background',
          'transition-transform duration-[980ms] ease-[cubic-bezier(0.76,0,0.24,1)]',
          phase === 'revealing' ? 'scale-100' : 'scale-0',
        ].join(' ')}
        style={{
          left: wipeOrigin.x,
          top: wipeOrigin.y,
          transform: `translate(-50%, -50%) ${phase === 'revealing' ? 'scale(1)' : 'scale(0)'}`,
        }}
      />
      <div className="absolute inset-0 flex items-center overflow-hidden pointer-events-none select-none">
        <div className="preloader-marquee">
          <span className="preloader-marquee-text text-[28vw] font-bold uppercase tracking-tight opacity-[0.05] whitespace-nowrap pr-[8vw] text-foreground leading-none">
            {marqueeText}&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
          <span className="preloader-marquee-text text-[28vw] font-bold uppercase tracking-tight opacity-[0.05] whitespace-nowrap pr-[8vw] text-foreground leading-none">
            {marqueeText}&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
        </div>
      </div>

      <div className="preloader-shell relative z-10 w-[min(88vw,620px)]">
        <div
          className={[
            'preloader-panel relative overflow-hidden rounded-full border border-primary/85 bg-card shadow-[0_0_40px_rgba(15,63,255,0.22)]',
            'transition-opacity duration-300 ease-out',
            phase === 'revealing' ? 'opacity-0' : 'opacity-100',
          ].join(' ')}
        >
          <div
            className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-300 ease-out"
            style={{ width: progressWidth }}
          />

          <div className="preloader-button relative grid min-h-[86px] place-items-center px-8 py-5 md:min-h-[92px] md:px-14">
            {showLoading && (
              <>
                <div className="preloader-loading-row relative z-10 flex w-full items-center justify-center gap-7 text-center text-foreground md:gap-10">
                  {loadingContent}
                </div>
                <div
                  className="preloader-loading-row pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-7 overflow-hidden px-8 text-center text-white md:gap-10 md:px-14"
                  style={{ clipPath: `inset(0 ${100 - (showWelcome ? 100 : count)}% 0 0)` }}
                  aria-hidden="true"
                >
                  {loadingContent}
                </div>
              </>
            )}

            {showWelcome && (
              <button
                ref={buttonRef}
                type="button"
                onClick={startReveal}
                className="grid h-full min-h-[46px] w-full place-items-center text-center outline-none transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                aria-label={`${welcomeText}. ${enterText}`}
              >
                <span className="preloader-welcome-copy flex max-w-full flex-col items-center justify-center gap-1 text-white">
                  <span className="sr-only">{welcomeText}</span>
                  {welcomeLines.map((line) => (
                    <FuzzyText
                      key={line}
                      fontSize="clamp(1.75rem,2.75vw,3rem)"
                      fontWeight={700}
                      fontFamily="'Clash Grotesk', system-ui, sans-serif"
                      color="#ffffff"
                      enableHover={false}
                      baseIntensity={reduceMotion ? 0 : 0.08}
                      fuzzRange={reduceMotion ? 0 : 10}
                      fps={reduceMotion ? 12 : 30}
                      className="preloader-fuzzy-line pointer-events-none block max-w-full"
                    >
                      {line}
                    </FuzzyText>
                  ))}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1023px) {
          .preloader-shell {
            width: min(78vw, 32rem);
            min-width: min(18rem, calc(100vw - 2rem));
          }

          .preloader-button {
            min-height: clamp(4.75rem, 12vw, 5.75rem);
            padding: clamp(1rem, 3vw, 1.25rem) clamp(1.2rem, 4vw, 2.25rem);
          }

          .preloader-loading-row {
            gap: clamp(0.85rem, 4vw, 1.8rem);
          }

          .preloader-loading-label,
          .preloader-loading-count {
            font-size: clamp(1.05rem, 4.8vw, 2.05rem);
            line-height: 1;
          }

          .preloader-loading-label {
            letter-spacing: clamp(0.08em, 0.9vw, 0.13em);
          }

          .preloader-marquee-text {
            font-size: clamp(9rem, 42vw, 22rem);
          }

          .preloader-fuzzy-line {
            width: auto;
            max-width: 100%;
            height: auto;
          }
        }

        @media (max-width: 1023px) and (orientation: landscape) {
          .preloader-shell {
            width: min(56vw, 31rem);
          }

          .preloader-button {
            min-height: clamp(4.2rem, 15svh, 5.25rem);
            padding-block: clamp(0.85rem, 3svh, 1.1rem);
          }

          .preloader-loading-label,
          .preloader-loading-count {
            font-size: clamp(1.05rem, 3.4vw, 1.85rem);
          }

          .preloader-marquee-text {
            font-size: clamp(8rem, 30vw, 18rem);
          }

          .preloader-fuzzy-line {
            max-height: clamp(1.55rem, 7svh, 2.45rem);
          }
        }

        @media (max-width: 380px) {
          .preloader-shell {
            width: min(82vw, 22rem);
          }

          .preloader-button {
            min-height: 4.45rem;
            padding-inline: 1rem;
          }

          .preloader-loading-row {
            gap: 0.8rem;
          }

          .preloader-loading-label,
          .preloader-loading-count {
            font-size: clamp(0.95rem, 4.8vw, 1.2rem);
          }
        }

        .preloader-fuzzy-line {
          max-width: 100%;
          height: auto;
          filter: drop-shadow(0 0 14px rgba(255, 255, 255, 0.16));
        }
      `}</style>
    </div>
  );
}

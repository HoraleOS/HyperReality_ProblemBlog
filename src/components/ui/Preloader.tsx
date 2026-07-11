import { useState, useEffect } from 'react';
import { prefersReducedMotion } from '@motion/motion-preferences';
import FuzzyText from './FuzzyText';

type Phase = 'counting' | 'welcome' | 'revealing' | 'done';

function dispatchPreloaderDone() {
  document.documentElement.dataset.preloaderDone = 'true';
  window.dispatchEvent(new CustomEvent('hr:preloader-done'));
}

export default function Preloader() {
  const [phase, setPhase] = useState<Phase>('counting');
  const [count, setCount] = useState(0);
  const [lang, setLang] = useState<'es' | 'en'>('es');

  useEffect(() => {
    const stored = localStorage.getItem('hr-lang');
    if (stored === 'en') setLang('en');
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (!prefersReducedMotion()) return;
    document.body.style.overflow = '';
    setPhase('done');
    dispatchPreloaderDone();
  }, []);

  useEffect(() => {
    if (phase !== 'counting') return;

    let loaded = document.readyState === 'complete';
    let statueReady =
      !window.matchMedia('(min-width: 1280px)').matches ||
      document.documentElement.dataset.statueReady === 'true';
    let frame = 0;
    const startedAt = performance.now();
    const minimumDuration = 3800;

    const onLoad = () => {
      loaded = true;
    };
    const onStatueReady = () => {
      statueReady = true;
    };
    const fallbackReady = window.setTimeout(() => {
      statueReady = true;
    }, 6500);
    window.addEventListener('load', onLoad, { once: true });
    window.addEventListener('hr:statue-ready', onStatueReady, { once: true });

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const baseProgress = Math.min(elapsed / minimumDuration, 1);
      const easedProgress = 1 - Math.pow(1 - baseProgress, 2.2);
      const canComplete = loaded && statueReady;
      const maxAllowed = canComplete ? 100 : 88;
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
      window.clearTimeout(fallbackReady);
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('hr:statue-ready', onStatueReady);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'revealing') return;
    const t = setTimeout(() => {
      document.body.style.overflow = '';
      setPhase('done');
      dispatchPreloaderDone();
    }, 700);
    return () => clearTimeout(t);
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

  return (
    <div
      className={[
        'fixed inset-0 z-[9999] flex items-center justify-center bg-background text-foreground font-sans',
        'transition-transform duration-700 ease-in-out',
        phase === 'revealing' ? '-translate-y-full' : 'translate-y-0',
      ].join(' ')}
      style={{ fontFamily: 'var(--font-family-project)' }}
    >
      <div className="absolute inset-0 flex items-center overflow-hidden pointer-events-none select-none">
        <div className="preloader-marquee">
          <span className="text-[28vw] font-bold uppercase tracking-tight opacity-[0.05] whitespace-nowrap pr-[8vw] text-foreground leading-none">
            {marqueeText}&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
          <span className="text-[28vw] font-bold uppercase tracking-tight opacity-[0.05] whitespace-nowrap pr-[8vw] text-foreground leading-none">
            {marqueeText}&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
        </div>
      </div>

      <div className="relative z-10 w-[min(88vw,620px)]">
        <div className="relative overflow-hidden rounded-full border border-primary/85 bg-card shadow-[0_0_40px_rgba(15,63,255,0.22)]">
          <div
            className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-300 ease-out"
            style={{ width: `${showWelcome ? 100 : count}%` }}
          />

          <div className="relative grid min-h-[86px] place-items-center px-8 py-5 md:min-h-[92px] md:px-14">
            {showLoading && (
              <div className="flex w-full items-center justify-center gap-7 text-center text-card-foreground md:gap-10">
                <span className="text-[clamp(1.45rem,2.4vw,2.6rem)] font-semibold uppercase leading-none tracking-[0.14em]">
                  {loadingText}
                </span>
                <span className="text-[clamp(1.45rem,2.4vw,2.6rem)] font-semibold leading-none tabular-nums">
                  {`${count}%`}
                </span>
              </div>
            )}

            {showWelcome && (
              <button
                type="button"
                onClick={() => setPhase('revealing')}
                className="grid h-full min-h-[46px] w-full place-items-center text-center outline-none transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                aria-label={`${welcomeText}. ${enterText}`}
              >
                <span className="flex max-w-full flex-col items-center justify-center gap-1">
                  {welcomeLines.map((line) => (
                    <FuzzyText
                      key={line}
                      fontFamily="'Clash Grotesk Variable', 'Clash Grotesk', system-ui, sans-serif"
                      fontWeight={700}
                      color="#ffffff"
                      enableHover={false}
                      baseIntensity={0.08}
                      fuzzRange={10}
                      letterSpacing={0}
                      fontSize="clamp(1.75rem, 2.75vw, 3rem)"
                      className="pointer-events-none block max-w-full"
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
    </div>
  );
}

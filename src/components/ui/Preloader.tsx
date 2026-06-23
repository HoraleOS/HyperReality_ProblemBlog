import React, { useState, useEffect } from 'react';
import { prefersReducedMotion } from '@motion/motion-preferences';

type Phase = 'counting' | 'wiping' | 'welcome' | 'revealing' | 'done';

function dispatchPreloaderDone() {
  document.documentElement.dataset.preloaderDone = 'true';
  window.dispatchEvent(new CustomEvent('hr:preloader-done'));
}

function resolveIsDark(): boolean {
  const stored = localStorage.getItem('hr-theme');
  const attr = document.documentElement.getAttribute('data-theme');
  return (stored ?? attr ?? 'dark') !== 'light';
}

export default function Preloader() {
  const [phase, setPhase] = useState<Phase>('counting');
  const [count, setCount] = useState(0);
  const [clipProgress, setClipProgress] = useState(0);
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return resolveIsDark();
  });

  useEffect(() => {
    const stored = localStorage.getItem('hr-lang');
    if (stored === 'en') setLang('en');
  }, []);

  useEffect(() => {
    setIsDark(resolveIsDark());

    const observer = new MutationObserver(() => {
      setIsDark(resolveIsDark());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    if (!prefersReducedMotion()) return;
    document.body.style.overflow = '';
    setPhase('done');
    dispatchPreloaderDone();
  }, []);

  useEffect(() => {
    if (phase !== 'counting') return;

    let current = 0;
    let loaded = document.readyState === 'complete';

    const onLoad = () => { loaded = true; };
    window.addEventListener('load', onLoad, { once: true });

    const interval = setInterval(() => {
      const maxAllowed = loaded ? 100 : 90;
      const speed = loaded ? 5 : current < 70 ? 1.8 : 0.6;
      current = Math.min(current + speed, maxAllowed);
      setCount(Math.floor(current));

      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => setPhase('wiping'), 400);
      }
    }, 30);

    return () => {
      clearInterval(interval);
      window.removeEventListener('load', onLoad);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'wiping') return;

    let progress = 0;
    const interval = setInterval(() => {
      progress = Math.min(progress + 3.5, 100);
      setClipProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => setPhase('welcome'), 100);
      }
    }, 16);

    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'welcome') return;
    const t = setTimeout(() => setPhase('revealing'), 850);
    return () => clearTimeout(t);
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
  const welcomeText = lang === 'en' ? 'WELCOME' : 'BIENVENIDO';
  const marqueeText = lang === 'en'
    ? '3D and Augmented Reality Experiences for your Brand'
    : 'Experiencias 3D y Realidad Aumentada para tu Marca';

  const isWipingOrLater = phase === 'wiping' || phase === 'welcome';

  const bgColor = isDark ? 'bg-black' : 'bg-[#f0f0f0]';
  const cardBg = isDark ? 'bg-[#0d0d0d]' : 'bg-white';
  const textColor = isDark ? 'text-white' : 'text-black';
  const wiperColor = isDark ? 'bg-white/40' : 'bg-black/40';
  const marqueeText_ = isDark ? 'text-white' : 'text-black';

  return (
    <div
      aria-hidden="true"
      className={[
        'fixed inset-0 z-[9999] flex items-center justify-center',
        'transition-transform duration-700 ease-in-out',
        phase === 'revealing' ? '-translate-y-full' : 'translate-y-0',
        bgColor,
      ].join(' ')}
    >
      <div className="absolute inset-0 flex items-center overflow-hidden pointer-events-none select-none">
        <div className="preloader-marquee">
          <span className={`text-[10vw] font-bold uppercase tracking-tight opacity-[0.05] whitespace-nowrap pr-[8vw] ${marqueeText_}`}>
            {marqueeText}&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
          <span className={`text-[10vw] font-bold uppercase tracking-tight opacity-[0.05] whitespace-nowrap pr-[8vw] ${marqueeText_}`}>
            {marqueeText}&nbsp;&nbsp;·&nbsp;&nbsp;
          </span>
        </div>
      </div>

      <div
        className="relative z-10 rounded-full p-[2px]"
        style={{
          background: 'linear-gradient(90deg, #0F3FFF 0%, #0F3FFF 55%, transparent 100%)',
        }}
      >
        <div className={`rounded-full px-10 py-[14px] min-w-[300px] ${cardBg}`}>
          <div className="relative h-5 overflow-hidden">
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ clipPath: `inset(0 ${100 - clipProgress}% 0 0)` }}
            >
              <span className={`text-sm font-semibold tracking-[0.25em] uppercase ${textColor}`}>
                {welcomeText}
              </span>
            </div>

            <div
              className="absolute inset-0 flex items-center justify-between"
              style={{
                clipPath: isWipingOrLater ? `inset(0 0 0 ${clipProgress}%)` : 'none',
              }}
            >
              <span className={`text-sm font-semibold tracking-[0.15em] uppercase ${textColor}`}>
                {loadingText}
              </span>
              <span className={`text-sm font-semibold tabular-nums ${textColor}`}>
                {isWipingOrLater ? '100%' : `${count}%`}
              </span>
            </div>

            {phase === 'wiping' && clipProgress < 99 && (
              <div
                className={`absolute top-0 bottom-0 w-[2px] ${wiperColor}`}
                style={{ left: `${clipProgress}%`, transform: 'translateX(-50%)' }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '@motion/gsap';
import './StaggeredMenu.css';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const COMPACT_HEADER_SCROLL_Y = 24;
const HERO_SOCIALS_TRANSFER_RATIO = 0.8;

const isVisibleElement = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  const styles = window.getComputedStyle(element);

  return (
    rect.width > 0 &&
    rect.height > 0 &&
    styles.display !== 'none' &&
    styles.visibility !== 'hidden' &&
    Number.parseFloat(styles.opacity || '1') > 0.01
  );
};

const getNavigationTarget = (id: string, fallback: HTMLElement) => {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-target]'));
  return (
    candidates.find((element) => element.dataset.navTarget === id && isVisibleElement(element)) ??
    fallback
  );
};

const getElementTop = (element: HTMLElement) =>
  window.scrollY + element.getBoundingClientRect().top;

const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

const getDesktopStoryTarget = (id: string) => {
  if (!window.matchMedia('(min-width: 1280px)').matches) return null;

  const introTrack = document.querySelector<HTMLElement>('[data-intro-track]');
  const productsSection = document.querySelector<HTMLElement>('[data-products-section]');
  const highlightsSection = document.querySelector<HTMLElement>('[data-highlights-section]');
  const processSection = document.querySelector<HTMLElement>('[data-process-section]');
  const clientsSection = document.querySelector<HTMLElement>('[data-clients-section]');
  const contactSection = document.querySelector<HTMLElement>('[data-contact-section]');
  const blogSection = document.querySelector<HTMLElement>('[data-blog-section]');

  if ((id === 'hero-section' || id === 'nosotros') && introTrack && isVisibleElement(introTrack)) {
    const top = getElementTop(introTrack);
    const distance = Math.max(0, introTrack.offsetHeight - window.innerHeight);
    const progress = id === 'hero-section' ? 0.34 : 0.97;

    return Math.max(0, top + distance * progress);
  }

  if (id === 'productos' && productsSection) {
    return Math.max(0, getElementTop(productsSection));
  }

  if (id === 'casos' && highlightsSection) {
    const isPinnedCarousel = window.matchMedia('(min-width: 1280px)').matches;
    const engageOffset = isPinnedCarousel ? window.innerHeight * 0.05 : 0;
    return Math.max(0, getElementTop(highlightsSection) + engageOffset);
  }

  if (id === 'proceso' && processSection) {
    return Math.max(0, getElementTop(processSection) + processSection.offsetHeight * 0.33);
  }

  if (id === 'clientes' && clientsSection) {
    return Math.max(0, getElementTop(clientsSection) + window.innerHeight * 0.82 * 0.99);
  }

  if (id === 'contacto' && contactSection) {
    const rect = contactSection.getBoundingClientRect();
    const centerY = window.scrollY + rect.top + rect.height / 2;
    return Math.max(0, centerY - window.innerHeight * 0.42);
  }

  if (id === 'blog' && blogSection) {
    const viewportPadding = Math.min(Math.max(window.innerHeight * 0.1, 72), 120);
    return Math.max(0, getElementTop(blogSection) - viewportPadding);
  }

  return null;
};

const getScrollTopForTarget = (id: string, element: HTMLElement) => {
  const storyTarget = getDesktopStoryTarget(id);
  if (storyTarget !== null) return storyTarget;

  const rect = element.getBoundingClientRect();
  const elementTop = window.scrollY + rect.top;
  const viewportHeight = window.innerHeight;

  if (id === 'hero-section') return Math.max(0, elementTop);

  const viewportPadding = Math.min(Math.max(viewportHeight * 0.1, 72), 120);
  const availableHeight = viewportHeight - viewportPadding * 2;

  if (rect.height > availableHeight) {
    return Math.max(0, elementTop - viewportPadding);
  }

  return Math.max(0, elementTop + rect.height / 2 - viewportHeight / 2);
};

const centerHashTarget = (
  hash: string,
  updateHistory: boolean,
  behavior: ScrollBehavior = 'smooth',
) => {
  if (!hash || typeof window === 'undefined') return false;

  const id = decodeURIComponent(hash.replace(/^#/, ''));
  const target = document.getElementById(id);
  if (!target) return false;

  const navigationTarget = getNavigationTarget(id, target);
  const nextTop = getScrollTopForTarget(id, navigationTarget);

  window.scrollTo({ top: nextTop, behavior });

  if (updateHistory) {
    window.history.pushState(null, '', `#${id}`);
  }

  return true;
};

export interface StaggeredMenuItem {
  label: string;
  ariaLabel?: string;
  link: string;
}

export interface StaggeredMenuSocialItem {
  label: string;
  link: string;
}

export interface StaggeredMenuProps {
  position?: 'left' | 'right';
  colors?: string[];
  items?: StaggeredMenuItem[];
  socialItems?: StaggeredMenuSocialItem[];
  displaySocials?: boolean;
  displayItemNumbering?: boolean;
  className?: string;
  logoUrl?: string;
  logoLabel?: React.ReactNode;
  menuButtonColor?: string;
  openMenuButtonColor?: string;
  accentColor?: string;
  changeMenuColorOnOpen?: boolean;
  isFixed?: boolean;
  closeOnClickAway?: boolean;
  rightExtras?: React.ReactNode;
  panelTopExtras?: React.ReactNode;
  panelExtras?: React.ReactNode;
  openLabel?: string;
  closeLabel?: string;
  navAriaLabel?: string;
  logoAriaLabel?: string;
  openMenuAriaLabel?: string;
  closeMenuAriaLabel?: string;
  panelAriaLabel?: string;
  onMenuOpen?: () => void;
  onMenuClose?: () => void;
}

export const StaggeredMenu: React.FC<StaggeredMenuProps> = ({
  position = 'right',
  colors = ['#0a0a12', '#0F3FFF'],
  items = [],
  socialItems = [],
  displaySocials = false,
  displayItemNumbering = true,
  className,
  logoUrl,
  logoLabel,
  menuButtonColor = '#fff',
  openMenuButtonColor = '#fff',
  accentColor = '#0F3FFF',
  changeMenuColorOnOpen = false,
  isFixed = false,
  closeOnClickAway = true,
  rightExtras,
  panelTopExtras,
  panelExtras,
  openLabel = 'Menu',
  closeLabel = 'Close',
  navAriaLabel = 'Main navigation',
  logoAriaLabel = 'Home',
  openMenuAriaLabel = 'Open menu',
  closeMenuAriaLabel = 'Close menu',
  panelAriaLabel = 'Navigation menu',
  onMenuOpen,
  onMenuClose,
}) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroSocialsHidden, setHeroSocialsHidden] = useState(false);
  const [visualViewportWidth, setVisualViewportWidth] = useState<number | null>(null);
  const openRef = useRef(false);
  const panelRef = useRef<HTMLElement>(null);
  const preLayersRef = useRef<HTMLDivElement>(null);
  const preLayerElsRef = useRef<HTMLElement[]>([]);
  const plusHRef = useRef<HTMLSpanElement>(null);
  const plusVRef = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const textInnerRef = useRef<HTMLSpanElement>(null);
  const textWrapRef = useRef<HTMLSpanElement>(null);
  const [textLines, setTextLines] = useState([openLabel, closeLabel]);

  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);
  const spinTweenRef = useRef<gsap.core.Tween | null>(null);
  const textCycleAnimRef = useRef<gsap.core.Tween | null>(null);
  const colorTweenRef = useRef<gsap.core.Tween | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);
  const itemEntranceTweenRef = useRef<gsap.core.Tween | null>(null);

  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      const plusH = plusHRef.current;
      const plusV = plusVRef.current;
      const icon = iconRef.current;
      const textInner = textInnerRef.current;
      if (!panel || !plusH || !plusV || !icon || !textInner) return;

      const preLayers = preContainer
        ? Array.from(preContainer.querySelectorAll<HTMLElement>('.sm-prelayer'))
        : [];
      preLayerElsRef.current = preLayers;

      const offscreen = position === 'left' ? -100 : 100;
      gsap.set([panel, ...preLayers], { xPercent: offscreen, opacity: 1 });
      if (preContainer) gsap.set(preContainer, { xPercent: 0, opacity: 1 });
      gsap.set(plusH, { transformOrigin: '50% 50%', rotate: 0 });
      gsap.set(plusV, { transformOrigin: '50% 50%', rotate: 90 });
      gsap.set(icon, { rotate: 0, transformOrigin: '50% 50%' });
      gsap.set(textInner, { yPercent: 0 });
    });
    return () => ctx.revert();
  }, [position]);

  useIsomorphicLayoutEffect(() => {
    if (!toggleBtnRef.current) return;
    gsap.set(toggleBtnRef.current, { color: menuButtonColor });
  }, [menuButtonColor]);

  useEffect(() => {
    const syncVisualViewportWidth = () => {
      const width = window.visualViewport?.width;
      if (width) setVisualViewportWidth(width);
    };

    syncVisualViewportWidth();
    const timeout = window.setTimeout(syncVisualViewportWidth, 250);
    window.visualViewport?.addEventListener('resize', syncVisualViewportWidth, { passive: true });
    window.visualViewport?.addEventListener('scroll', syncVisualViewportWidth, { passive: true });

    return () => {
      window.clearTimeout(timeout);
      window.visualViewport?.removeEventListener('resize', syncVisualViewportWidth);
      window.visualViewport?.removeEventListener('scroll', syncVisualViewportWidth);
    };
  }, []);

  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    closeTweenRef.current?.kill();
    closeTweenRef.current = null;
    itemEntranceTweenRef.current?.kill();

    const itemEls = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemLabel'));
    const numberEls = Array.from(
      panel.querySelectorAll<HTMLElement>('.sm-panel-list[data-numbering] .sm-panel-item'),
    );
    const socialTitle = panel.querySelector<HTMLElement>('.sm-socials-title');
    const socialLinks = Array.from(panel.querySelectorAll<HTMLElement>('.sm-socials-link'));

    const offscreen = position === 'left' ? -100 : 100;

    if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
    if (numberEls.length) gsap.set(numberEls, { '--sm-num-opacity': 0 });
    if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
    if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    layers.forEach((el, i) => {
      tl.fromTo(
        el,
        { xPercent: offscreen },
        { xPercent: 0, duration: 0.5, ease: 'power4.out' },
        i * 0.07,
      );
    });

    const lastTime = layers.length ? (layers.length - 1) * 0.07 : 0;
    const panelInsertTime = lastTime + (layers.length ? 0.08 : 0);
    const panelDuration = 0.65;

    tl.fromTo(
      panel,
      { xPercent: offscreen },
      { xPercent: 0, duration: panelDuration, ease: 'power4.out' },
      panelInsertTime,
    );

    if (itemEls.length) {
      const itemsStart = panelInsertTime + panelDuration * 0.15;
      tl.to(
        itemEls,
        {
          yPercent: 0,
          rotate: 0,
          duration: 1,
          ease: 'power4.out',
          stagger: { each: 0.1, from: 'start' },
        },
        itemsStart,
      );
      if (numberEls.length) {
        tl.to(
          numberEls,
          {
            duration: 0.6,
            ease: 'power2.out',
            '--sm-num-opacity': 1,
            stagger: { each: 0.08, from: 'start' },
          },
          itemsStart + 0.1,
        );
      }
    }

    if (socialTitle || socialLinks.length) {
      const socialsStart = panelInsertTime + panelDuration * 0.4;
      if (socialTitle) {
        tl.to(socialTitle, { opacity: 1, duration: 0.5, ease: 'power2.out' }, socialsStart);
      }
      if (socialLinks.length) {
        tl.to(
          socialLinks,
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            stagger: { each: 0.08, from: 'start' },
          },
          socialsStart + 0.04,
        );
      }
    }

    openTlRef.current = tl;
    return tl;
  }, [position]);

  const playOpen = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    const tl = buildOpenTimeline();
    if (tl) {
      tl.eventCallback('onComplete', () => {
        busyRef.current = false;
      });
      tl.play(0);
    } else {
      busyRef.current = false;
    }
  }, [buildOpenTimeline]);

  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;
    itemEntranceTweenRef.current?.kill();

    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return;

    const offscreen = position === 'left' ? -100 : 100;
    closeTweenRef.current?.kill();
    closeTweenRef.current = gsap.to([...layers, panel], {
      xPercent: offscreen,
      duration: 0.32,
      ease: 'power3.in',
      overwrite: 'auto',
      onComplete: () => {
        const iEls = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemLabel'));
        if (iEls.length) gsap.set(iEls, { yPercent: 140, rotate: 10 });
        const nEls = Array.from(
          panel.querySelectorAll<HTMLElement>('.sm-panel-list[data-numbering] .sm-panel-item'),
        );
        if (nEls.length) gsap.set(nEls, { '--sm-num-opacity': 0 });
        const sTitle = panel.querySelector<HTMLElement>('.sm-socials-title');
        const sLinks = Array.from(panel.querySelectorAll<HTMLElement>('.sm-socials-link'));
        if (sTitle) gsap.set(sTitle, { opacity: 0 });
        if (sLinks.length) gsap.set(sLinks, { y: 25, opacity: 0 });
        busyRef.current = false;
      },
    });
  }, [position]);

  const animateIcon = useCallback((opening: boolean) => {
    spinTweenRef.current?.kill();
    const icon = iconRef.current;
    if (!icon) return;
    spinTweenRef.current = gsap.to(icon, {
      rotate: opening ? 225 : 0,
      duration: opening ? 0.8 : 0.35,
      ease: opening ? 'power4.out' : 'power3.inOut',
      overwrite: 'auto',
    });
  }, []);

  const animateColor = useCallback(
    (opening: boolean) => {
      const btn = toggleBtnRef.current;
      if (!btn) return;
      colorTweenRef.current?.kill();
      if (changeMenuColorOnOpen) {
        colorTweenRef.current = gsap.to(btn, {
          color: opening ? openMenuButtonColor : menuButtonColor,
          delay: 0.18,
          duration: 0.3,
          ease: 'power2.out',
        });
      } else {
        gsap.set(btn, { color: menuButtonColor });
      }
    },
    [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen],
  );

  const animateText = useCallback(
    (opening: boolean) => {
      const inner = textInnerRef.current;
      if (!inner) return;
      textCycleAnimRef.current?.kill();

      const currentLabel = opening ? openLabel : closeLabel;
      const targetLabel = opening ? closeLabel : openLabel;
      const cycles = 3;
      const seq = [currentLabel];
      let last = currentLabel;
      for (let i = 0; i < cycles; i++) {
        last = last === openLabel ? closeLabel : openLabel;
        seq.push(last);
      }
      if (last !== targetLabel) seq.push(targetLabel);
      seq.push(targetLabel);
      setTextLines(seq);

      gsap.set(inner, { yPercent: 0 });
      const lineCount = seq.length;
      const finalShift = ((lineCount - 1) / lineCount) * 100;
      textCycleAnimRef.current = gsap.to(inner, {
        yPercent: -finalShift,
        duration: 0.5 + lineCount * 0.07,
        ease: 'power4.out',
      });
    },
    [openLabel, closeLabel],
  );

  const toggleMenu = useCallback(() => {
    const target = !openRef.current;
    openRef.current = target;
    setOpen(target);
    if (target) {
      onMenuOpen?.();
      playOpen();
    } else {
      onMenuClose?.();
      playClose();
    }
    animateIcon(target);
    animateColor(target);
    animateText(target);
  }, [playOpen, playClose, animateIcon, animateColor, animateText, onMenuOpen, onMenuClose]);

  const closeMenu = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setOpen(false);
    onMenuClose?.();
    playClose();
    animateIcon(false);
    animateColor(false);
    animateText(false);
  }, [playClose, animateIcon, animateColor, animateText, onMenuClose]);

  const handleItemClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, link: string) => {
      const nextUrl = new URL(link, window.location.href);
      const isSamePage =
        nextUrl.origin === window.location.origin &&
        normalizePath(nextUrl.pathname) === normalizePath(window.location.pathname);

      if (!nextUrl.hash || !isSamePage) return;

      event.preventDefault();
      closeMenu();
      window.setTimeout(() => centerHashTarget(nextUrl.hash, true), 120);
    },
    [closeMenu],
  );

  useEffect(() => {
    const scrollCurrentHash = () => {
      if (!window.location.hash) return;
      centerHashTarget(window.location.hash, false, 'auto');
    };

    const timeouts = [180, 700, 1400, 2400].map((delay) =>
      window.setTimeout(scrollCurrentHash, delay),
    );
    window.addEventListener('hashchange', scrollCurrentHash);
    window.addEventListener('hr:preloader-done', scrollCurrentHash);
    window.addEventListener('hr:visual-ready', scrollCurrentHash);

    return () => {
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
      window.removeEventListener('hashchange', scrollCurrentHash);
      window.removeEventListener('hr:preloader-done', scrollCurrentHash);
      window.removeEventListener('hr:visual-ready', scrollCurrentHash);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > COMPACT_HEADER_SCROLL_Y);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let raf = 0;

    const readHeroSocialsState = () => {
      const heroSocials = document.querySelector<HTMLElement>('[data-hero-social]');
      if (!heroSocials) return window.scrollY > window.innerHeight * 0.8;

      const styles = window.getComputedStyle(heroSocials);
      const rect = heroSocials.getBoundingClientRect();
      const opacity = Number.parseFloat(styles.opacity || '1');
      const isVisuallyDisabled = styles.display === 'none' || styles.visibility === 'hidden';
      const isOutsideViewport = rect.bottom <= 0 || rect.top >= window.innerHeight;
      const isPastHeroSocialsRange =
        window.scrollY > window.innerHeight * HERO_SOCIALS_TRANSFER_RATIO;

      return isVisuallyDisabled || isOutsideViewport || opacity <= 0.05 || isPastHeroSocialsRange;
    };

    const updateHeroSocialsState = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        const next = readHeroSocialsState();
        setHeroSocialsHidden((current) => (current === next ? current : next));
      });
    };

    updateHeroSocialsState();
    window.addEventListener('scroll', updateHeroSocialsState, { passive: true });
    window.addEventListener('resize', updateHeroSocialsState);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updateHeroSocialsState);
      window.removeEventListener('resize', updateHeroSocialsState);
    };
  }, []);

  useEffect(() => {
    if (!closeOnClickAway || !open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(e.target as Node)
      ) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeOnClickAway, open, closeMenu]);

  const prelayerColors = (() => {
    const raw = colors.slice(0, 4);
    const arr = [...raw];
    if (arr.length >= 3) arr.splice(Math.floor(arr.length / 2), 1);
    return arr;
  })();

  return (
    <div
      className={['staggered-menu-wrapper', isFixed ? 'fixed-wrapper' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={
        {
          ...(accentColor ? { '--sm-accent': accentColor } : {}),
          ...(visualViewportWidth
            ? { '--sm-visual-viewport-width': `${visualViewportWidth}px` }
            : {}),
        } as React.CSSProperties
      }
      data-position={position}
      data-open={open || undefined}
      data-scrolled={scrolled && !open ? '' : undefined}
      data-socials-menu={heroSocialsHidden ? '' : undefined}
    >
      <div ref={preLayersRef} className="sm-prelayers" aria-hidden="true">
        {prelayerColors.map((c, i) => (
          <div key={i} className="sm-prelayer" style={{ background: c }} />
        ))}
      </div>

      <header className="staggered-menu-header" aria-label={navAriaLabel}>
        <a href="/" className="sm-logo" aria-label={logoAriaLabel}>
          {logoUrl && (
            <img
              src={logoUrl}
              alt="HyperReality"
              className="sm-logo-img"
              draggable={false}
              width={38}
              height={38}
            />
          )}
          {logoLabel && <span className="sm-logo-label">{logoLabel}</span>}
        </a>

        <div className="sm-header-right">
          {rightExtras}
          <button
            ref={toggleBtnRef}
            className="sm-toggle"
            aria-label={open ? closeMenuAriaLabel : openMenuAriaLabel}
            aria-expanded={open}
            aria-controls="staggered-menu-panel"
            onClick={toggleMenu}
            type="button"
          >
            <span ref={textWrapRef} className="sm-toggle-textWrap" aria-hidden="true">
              <span ref={textInnerRef} className="sm-toggle-textInner">
                {textLines.map((l, i) => (
                  <span className="sm-toggle-line" key={i}>
                    {l}
                  </span>
                ))}
              </span>
            </span>
            <span ref={iconRef} className="sm-icon" aria-hidden="true">
              <span ref={plusHRef} className="sm-icon-line" />
              <span ref={plusVRef} className="sm-icon-line" />
            </span>
          </button>
        </div>
      </header>

      <aside
        id="staggered-menu-panel"
        ref={panelRef}
        className="staggered-menu-panel"
        aria-hidden={!open}
        inert={!open}
        aria-label={panelAriaLabel}
      >
        <div className="sm-panel-inner">
          {panelTopExtras && <div className="sm-panel-top-extras">{panelTopExtras}</div>}
          <ul
            className="sm-panel-list"
            role="list"
            data-numbering={displayItemNumbering || undefined}
          >
            {items.length > 0 ? (
              items.map((it, idx) => (
                <li className="sm-panel-itemWrap" key={it.label + idx}>
                  <a
                    className="sm-panel-item"
                    href={it.link}
                    aria-label={it.ariaLabel ?? it.label}
                    data-index={idx + 1}
                    onClick={(event) => handleItemClick(event, it.link)}
                  >
                    <span className="sm-panel-itemLabel">{it.label}</span>
                  </a>
                </li>
              ))
            ) : (
              <li className="sm-panel-itemWrap" aria-hidden="true">
                <span className="sm-panel-item">
                  <span className="sm-panel-itemLabel">—</span>
                </span>
              </li>
            )}
          </ul>

          {displaySocials && socialItems.length > 0 && (
            <div className="sm-socials" aria-label="Redes sociales">
              <h3 className="sm-socials-title">Socials</h3>
              <ul className="sm-socials-list" role="list">
                {socialItems.map((s, i) => (
                  <li key={s.label + i} className="sm-socials-item">
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm-socials-link"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {panelExtras && <div className="sm-panel-extras">{panelExtras}</div>}
        </div>
      </aside>
    </div>
  );
};

export default StaggeredMenu;

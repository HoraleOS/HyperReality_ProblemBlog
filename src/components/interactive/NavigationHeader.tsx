import { useState, useEffect } from 'react';
import { StaggeredMenu } from './StaggeredMenu';
import type { StaggeredMenuItem } from './StaggeredMenu';
import { socialLinks } from '@config/socials';

function ThemeToggle({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className="nav-extra-btn"
    >
      {isDark ? (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

function LanguageToggle({ locale }: { locale: string }) {
  const isEN = locale === 'en';

  const toggle = () => {
    const nextLang = isEN ? 'es' : 'en';
    localStorage.setItem('hr-lang', nextLang);
    if (nextLang === 'en') {
      const p = window.location.pathname;
      window.location.href = '/en' + (p === '/' ? '' : p);
    } else {
      window.location.href = window.location.pathname.replace(/^\/en/, '') || '/';
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isEN ? 'Cambiar a español' : 'Switch to English'}
      className="nav-extra-btn nav-lang-btn"
    >
      {isEN ? 'ES' : 'EN'}
    </button>
  );
}

interface NavigationHeaderProps {
  logoUrl: string;
  items: StaggeredMenuItem[];
  locale: string;
}

export default function NavigationHeader({ logoUrl, items, locale }: NavigationHeaderProps) {
  const [availableItems, setAvailableItems] = useState<StaggeredMenuItem[]>([]);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const stored = localStorage.getItem('hr-theme');
    const current = document.documentElement.getAttribute('data-theme');
    return (stored ?? current ?? 'dark') !== 'light';
  });

  useEffect(() => {
    const stored = localStorage.getItem('hr-theme');
    const current = document.documentElement.getAttribute('data-theme');
    const resolved = stored ?? current ?? 'dark';
    const dark = resolved !== 'light';
    setIsDark(dark);
    document.documentElement.setAttribute('data-theme', resolved);
  }, []);

  useEffect(() => {
    const discoveredItems = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-section][id]'),
    ).map((section) => {
      const label = section.dataset.navLabel?.trim() || section.id;
      return {
        label,
        ariaLabel: section.dataset.navAriaLabel?.trim() || label,
        link: `#${section.id}`,
      };
    });

    if (discoveredItems.length > 0) {
      setAvailableItems(discoveredItems);
      return;
    }

    const resolvedItems = items.filter((item) => {
      if (!item.link.startsWith('#')) return true;
      return Boolean(document.getElementById(item.link.slice(1)));
    });
    setAvailableItems(resolvedItems);
  }, [items]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    const theme = next ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hr-theme', theme);
  };

  const menuColor = isDark ? '#ffffff' : '#000000';

  const renderControls = () => (
    <div className="sm-menu-controls">
      <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      <LanguageToggle locale={locale} />
    </div>
  );

  const socialAria = locale === 'en' ? 'Social media' : 'Redes sociales';

  const renderPanelExtras = () => (
    <div className="sm-panel-extras-inner">
      {renderControls()}
      <nav className="sm-panel-socials" aria-label={socialAria}>
        {socialLinks.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            className="sm-panel-social"
            dangerouslySetInnerHTML={{ __html: s.icon }}
          />
        ))}
      </nav>
    </div>
  );

  const logoLabel = (
    <>
      Hyper<strong>Reality</strong>
    </>
  );

  return (
    <StaggeredMenu
      position="right"
      items={availableItems}
      logoUrl={logoUrl}
      logoLabel={logoLabel}
      colors={isDark ? ['#0a0a12', '#0F3FFF'] : ['#f0f0f0', '#0F3FFF']}
      accentColor="#0F3FFF"
      menuButtonColor={menuColor}
      openMenuButtonColor={menuColor}
      changeMenuColorOnOpen={false}
      displaySocials={false}
      displayItemNumbering={true}
      isFixed={true}
      closeOnClickAway={true}
      rightExtras={renderControls()}
      panelExtras={renderPanelExtras()}
      openLabel="Menu"
      closeLabel="Close"
    />
  );
}

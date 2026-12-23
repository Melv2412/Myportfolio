'use client';

import { useEffect, useRef, useState } from 'react';

const LINKS = [
  ['a-propos', 'À propos'],
  ['projets', 'Projets'],
  ['competences', 'Compétences'],
  ['parcours', 'Parcours'],
  ['services', 'Services'],
  ['contact', 'Contact'],
];

function setTheme(theme: string) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('selected-theme', theme);
  } catch {
    // Storage blocked: the theme still applies to this visit.
  }
}

/** The new theme spreads out in a circle from the button, where the browser supports it. */
function toggleTheme(e: React.MouseEvent<HTMLButtonElement>) {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !document.startViewTransition) return setTheme(next);

  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme(next)).ready.then(() =>
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
    )
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="site-header">
      <div className="wrap bar">
        <a className="logo" href="#accueil">
          M&apos;BO<span>MELVIN</span>
        </a>
        <nav id="nav" className={`site-nav ${open ? 'open' : ''}`} aria-label="Principale">
          <ul>
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="tools">
          <button type="button" className="iconbtn theme" onClick={toggleTheme} aria-label="Changer de thème">
            <span className="cube" aria-hidden="true">
              <i className="uil uil-sun" />
              <i className="uil uil-moon" />
            </span>
          </button>
          <button
            ref={menuButton}
            type="button"
            className="iconbtn menu-btn"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen(!open)}
          >
            <i className={`uil ${open ? 'uil-times' : 'uil-bars'}`} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

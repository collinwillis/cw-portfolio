'use client';

import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { profile } from '@/src/content/site';
import styles from './Island.module.css';

const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'tools', label: 'Tools' },
  { id: 'contact', label: 'Contact' },
];

/**
 * The only chrome on the page: a Dynamic Island that opens into the menu.
 */
export default function Island() {
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const islandRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const island = islandRef.current;
    const menu = menuRef.current;
    if (island && menu) island.style.setProperty('--open-h', `${menu.scrollHeight + 44}px`);
    menu?.querySelector('a')?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    const onPointer = (event: PointerEvent) => {
      if (!island?.contains(event.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open, close]);

  const go = (id: string) => {
    close();
    lenis?.scrollTo(`#${id}`, { duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
  };

  return (
    <header className={styles.bar}>
      <div ref={islandRef} className={styles.island} data-open={open ? '' : undefined}>
        <button
          ref={buttonRef}
          type="button"
          className={styles.button}
          aria-expanded={open}
          aria-controls="island-menu"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span className={styles.lens} aria-hidden />
          <span className={styles.name}>{profile.name}</span>
          <span className={styles.glyph} aria-hidden>
            <i />
            <i />
          </span>
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <nav ref={menuRef} id="island-menu" className={styles.menu} aria-label="Sections" inert={!open}>
          <ul>
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    go(section.id);
                  }}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
          {profile.email ? (
            <a className={styles.cta} href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          ) : null}
        </nav>
      </div>
    </header>
  );
}

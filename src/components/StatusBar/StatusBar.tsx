'use client';

import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '@/src/lib/gsap';
import { useLocalTime } from '@/src/lib/hooks';
import { toneStore, useTone, type Tone } from '@/src/lib/tone';
import { profile } from '@/src/content/site';
import styles from './StatusBar.module.css';

const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'process', label: 'Process' },
  { id: 'about', label: 'About' },
  { id: 'toolbox', label: 'Toolbox' },
  { id: 'contact', label: 'Contact' },
];

/**
 * A phone status bar for the whole page. The Dynamic Island is the menu, and
 * the battery fills as you read.
 */
export default function StatusBar() {
  const tone = useTone();
  const time = useLocalTime();
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const islandRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const batteryRef = useRef<HTMLSpanElement>(null);

  // Flip the bar's ink to match whatever section sits under it.
  useEffect(() => {
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-tone]')).map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 26px',
        end: 'bottom 26px',
        onToggle: (self) => {
          if (self.isActive) toneStore.set(el.dataset.tone as Tone);
        },
      })
    );
    const progress = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => batteryRef.current?.style.setProperty('--level', self.progress.toFixed(3)),
    });
    return () => {
      triggers.forEach((t) => t.kill());
      progress.kill();
    };
  }, []);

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
    lenis?.scrollTo(`#${id}`, { duration: 2 });
  };

  return (
    <header className={styles.bar} data-ink={tone}>
      <span className={styles.time} aria-hidden>
        {time}
      </span>

      <div ref={islandRef} className={styles.island} data-open={open ? '' : undefined}>
        <button
          ref={buttonRef}
          type="button"
          className={styles.islandButton}
          aria-expanded={open}
          aria-controls="island-menu"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span className={styles.lens} aria-hidden />
          <span className={styles.islandName}>{profile.name}</span>
          <svg className={styles.chevron} viewBox="0 0 12 12" width="10" height="10" aria-hidden>
            <path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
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
            <a className={styles.menuCta} href={`mailto:${profile.email}`}>
              Email {profile.firstName}
            </a>
          ) : (
            <a
              className={styles.menuCta}
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                go('contact');
              }}
            >
              Send {profile.firstName} a message
            </a>
          )}
        </nav>
      </div>

      <span className={styles.glyphs} aria-hidden>
        <svg viewBox="0 0 18 12" width="17" height="11">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" width="15" height="11">
          <path
            d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.4 1.4a4.4 4.4 0 0 0-6.2 0zM1.3 4.6a9.6 9.6 0 0 1 13.4 0l-1.4 1.4a7.6 7.6 0 0 0-10.6 0z"
            fill="currentColor"
          />
        </svg>
        <span className={styles.battery} ref={batteryRef} title="Page progress">
          <span className={styles.batteryLevel} />
        </span>
      </span>
    </header>
  );
}

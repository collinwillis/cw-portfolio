'use client';

import { useLenis } from 'lenis/react';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FocusEvent, type MouseEvent } from 'react';
import { a11y, nav, profile } from '@/src/content/site';
import { ScrollTrigger } from '@/src/lib/gsap';
import { suspendDock } from '@/src/lib/island';
import { jumpTo } from '@/src/lib/jump';
import styles from './Island.module.css';

/**
 * The only chrome on the page: a Dynamic Island that opens into the menu. It
 * becomes each device's hardware (src/lib/island.ts): compact on the lock
 * screen, docked into the phone's own island where that island is big enough
 * to press, and out of the way under the Mac's menu bar. It needs scripts to
 * open, so without them it isn't shown (Island.module.css).
 */
export default function Island() {
  const [open, setOpen] = useState(false);
  // The story opens on the lock screen, where the Island is compact. Off the story (the not-found page) nothing is
  // locked, so it shows its name from the first paint.
  const locked = usePathname() === '/';
  const islandRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const openedAt = useRef(0);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Nothing in the Island transitions until the page is live. While the page loads, its contents (styled against
  // its size: a size container) can be restyled from their unstyled values, and transitions would play that: the
  // locked name fading out over the lock screen's first paint. Two frames, so the Island has been laid out first.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => islandRef.current?.setAttribute('data-live', ''));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // The menu always opens at the top of the page; it re-docks on close if the phone is still there.
  useEffect(() => {
    suspendDock('menu', open);
  }, [open]);

  // A resized window keeps its place in the story (src/lib/place.ts), which moves the scroll in px: that isn't
  // the visitor scrolling, so the menu stays open.
  useEffect(() => {
    const rebase = () => {
      openedAt.current = window.scrollY;
    };
    ScrollTrigger.addEventListener('refresh', rebase);
    return () => ScrollTrigger.removeEventListener('refresh', rebase);
  }, []);

  // Scrolling closes the menu.
  useLenis(
    lenis => {
      if (open && Math.abs(lenis.scroll - openedAt.current) > 8) close();
    },
    [open, close]
  );

  useEffect(() => {
    if (!open) return;
    const island = islandRef.current;
    const menu = menuRef.current;
    if (island && menu) island.style.setProperty('--open-h', `${menu.scrollHeight + 44}px`);
    menu?.querySelector('a')?.focus({ preventScroll: true });

    // Escape hands focus back to the Island only when it was in the menu; focus elsewhere stays put.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(Boolean(island?.contains(document.activeElement)));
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

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    openedAt.current = window.scrollY;
    setOpen(true);
  };

  // On the story, a section is a jump (src/lib/jump.ts). Off it (the not-found page), the link itself loads the home
  // page at the section. A modified click opens a new tab, as links do.
  const go = (event: MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    close();
    if (!document.getElementById(id)) return;
    event.preventDefault();
    jumpTo(`#${id}`, { veil: id === 'contact' ? 'sky' : 'paper', focus: `#${id}-title` });
  };

  // Focus moving on past the menu closes it, so the open menu never sits over the control that has focus.
  // A click on the menu's own padding moves focus nowhere (relatedTarget is null) and leaves it open.
  const onBlur = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (open && next instanceof Node && !islandRef.current?.contains(next)) close();
  };

  return (
    <header className={styles.bar}>
      <div
        ref={islandRef}
        className={styles.island}
        data-island
        data-locked={locked ? '' : undefined}
        data-open={open ? '' : undefined}
        onBlur={onBlur}
      >
        {/* Named for what it shows, so speech input can say 'Collin Willis'; aria-expanded gives the state. */}
        <button
          ref={buttonRef}
          type="button"
          className={styles.button}
          aria-label={`${profile.name}, ${a11y.menu}`}
          aria-expanded={open}
          aria-controls="island-menu"
          onClick={toggle}
        >
          <span className={styles.lens} aria-hidden />
          <span className={styles.name} data-name aria-hidden>
            {profile.name}
          </span>
          <span className={styles.glyph} aria-hidden>
            <i />
            <i />
          </span>
        </button>

        <nav ref={menuRef} id="island-menu" className={styles.menu} aria-label={a11y.sections} inert={!open}>
          <ul>
            {nav.map(section => (
              <li key={section.id}>
                <a href={`/#${section.id}`} onClick={event => go(event, section.id)}>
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

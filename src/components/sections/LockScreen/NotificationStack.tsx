'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import AppIcon from '@/src/components/ui/AppIcon';
import { a11y, brands, notifications } from '@/src/content/site';
import styles from './NotificationStack.module.css';

/**
 * Notifications piled the way a lock screen stacks them, newest on top. The
 * newest arrives a moment after the page opens and tucks the older ones
 * under it. That arrival is plain CSS gated on the lock screen's
 * data-ready, so it plays before hydration and plays again when the page
 * locks. Hovering with a mouse fans the stack out; a tap or Enter toggles it.
 * Where there's no room to fan out, CSS hides the toggle, and hovering
 * leaves the stack as it is too.
 */
export default function NotificationStack() {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const stack = [...notifications].reverse();

  // Locking the page again closes the stack at once, the way locking a phone collapses its notifications.
  // relock() restarts the lock screen's entrance under its veil by setting data-ready again: the stack closes in
  // that frame, its closing transitions skipped, so the newest arrives on the closed stack with the account in
  // place, as on first load. The inline script sets data-ready before hydration, so this only sees a relock.
  useEffect(() => {
    const lock = toggle.current?.closest('[data-lock]');
    if (!lock) return;
    const observer = new MutationObserver(() => {
      hovering.current = false;
      flushSync(() => setOpen(false));
      for (const animation of lock.getAnimations({ subtree: true }))
        if (animation instanceof CSSTransition) animation.finish();
    });
    observer.observe(lock, { attributes: true, attributeFilter: ['data-ready'] });
    return () => observer.disconnect();
  }, []);

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !toggle.current?.offsetParent) return;
    hovering.current = true;
    setOpen(true);
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    hovering.current = false;
    setOpen(false);
  };

  return (
    <div
      className={styles.stack}
      data-open={open ? '' : undefined}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        ref={toggle}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          if (!hovering.current) setOpen(v => !v);
        }}
      >
        <span className="visually-hidden">{a11y.showNotifications}</span>
      </button>
      <ul id={listId} className={styles.list} aria-label={a11y.notifications}>
        {stack.map((n, i) => (
          <li key={n.title} className={styles.item} data-index={i} style={{ '--i': i } as CSSProperties}>
            <AppIcon id={n.brand} size={34} className={styles.icon} />
            <div className={styles.text}>
              <p className={styles.row}>
                <b>{n.title}</b>
                <span>{n.time}</span>
              </p>
              <p className={styles.body}>{n.body}</p>
              <span className="visually-hidden">{a11y.from(brands[n.brand].name)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

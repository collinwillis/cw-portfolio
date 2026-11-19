'use client';

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import AppIcon from '@/src/components/ui/AppIcon';
import { brands, notifications } from '@/src/content/site';
import styles from './NotificationStack.module.css';

/**
 * Notifications piled the way a lock screen stacks them. Hovering with a
 * mouse fans them out; a tap or Enter toggles them.
 */
export default function NotificationStack({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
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
      className={[styles.stack, className].filter(Boolean).join(' ')}
      data-open={open ? '' : undefined}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => {
          if (!hovering.current) setOpen((v) => !v);
        }}
      >
        <span className="visually-hidden">{open ? 'Collapse notifications' : 'Show all notifications'}</span>
      </button>
      <ul className={styles.list} aria-label="Notifications">
        {notifications.map((n, i) => (
          <li key={n.title} className={styles.item} style={{ '--i': i } as CSSProperties}>
            <AppIcon id={n.brand} size={38} />
            <div className={styles.text}>
              <p className={styles.row}>
                <b>{n.title}</b>
                <span>{n.time}</span>
              </p>
              <p className={styles.body}>{n.body}</p>
              <span className="visually-hidden">from {brands[n.brand].name}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

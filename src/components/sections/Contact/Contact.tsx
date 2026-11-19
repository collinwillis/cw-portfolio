'use client';

import { useLenis } from 'lenis/react';
import { useState, type FormEvent } from 'react';
import { formatClock, useNow } from '@/src/lib/hooks';
import { contact, profile } from '@/src/content/site';
import Wallpaper from '../LockScreen/Wallpaper';
import styles from './Contact.module.css';

/**
 * The page ends where a conversation starts, under the same sky it opened
 * on. Sending opens the visitor's email app with their message written.
 */
export default function Contact() {
  const lenis = useLenis();
  const now = useNow(30_000);
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<string[]>([]);
  const canSend = Boolean(profile.email) && draft.trim().length > 0;

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !profile.email) return;
    setSent((messages) => [...messages, text]);
    setDraft('');
    const href = `mailto:${profile.email}?subject=${encodeURIComponent(contact.subject)}&body=${encodeURIComponent(text)}`;
    window.setTimeout(() => {
      window.location.href = href;
    }, 600);
  };

  const links = [
    profile.email && { label: 'Email', href: `mailto:${profile.email}` },
    profile.linkedin && { label: 'LinkedIn', href: profile.linkedin },
    profile.github && { label: 'GitHub', href: profile.github },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      <Wallpaper className={styles.wallpaper} />
      <div className={styles.grain} aria-hidden />
      <div className={styles.body}>
        <h2 id="contact-title" className={`display ${styles.title}`}>
          {contact.title}
        </h2>

        <div className={styles.thread}>
          <p className={styles.timestamp}>
            <b>Today</b> {now ? formatClock(now, true) : ''}
          </p>
          <ul className={styles.messages} aria-live="polite">
            <li className={styles.incoming}>{contact.message}</li>
            {sent.map((message, i) => (
              <li key={i} className={styles.outgoing}>
                {message}
              </li>
            ))}
          </ul>
          {sent.length > 0 ? <p className={styles.receipt}>Opening your email app</p> : null}

          <form className={styles.composer} onSubmit={send}>
            <label htmlFor="message" className="visually-hidden">
              Message to {profile.firstName}
            </label>
            <input
              id="message"
              className={styles.input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Message"
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" className={styles.send} disabled={!canSend}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="visually-hidden">Send</span>
            </button>
          </form>

          {links.length > 0 ? (
            <ul className={styles.links}>
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <footer className={styles.footer}>
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <button type="button" className={styles.top} onClick={() => lenis?.scrollTo(0, { duration: 2.8 })}>
          Back to top
        </button>
      </footer>
    </section>
  );
}

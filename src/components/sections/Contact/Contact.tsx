'use client';

import { useLenis } from 'lenis/react';
import { useState, type FormEvent } from 'react';
import { useLocalTime } from '@/src/lib/hooks';
import { contact, profile } from '@/src/content/site';
import styles from './Contact.module.css';

/**
 * The page ends where a conversation starts: a message thread. Sending opens
 * the visitor's email app with their message already written.
 */
export default function Contact() {
  const lenis = useLenis();
  const time = useLocalTime({ withPeriod: true });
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
    }, 650);
  };

  const links = [
    profile.email && { label: 'Email', href: `mailto:${profile.email}` },
    profile.linkedin && { label: 'LinkedIn', href: profile.linkedin },
    profile.github && { label: 'GitHub', href: profile.github },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <section id="contact" className={styles.contact} data-tone="dark" aria-labelledby="contact-title">
      <div className={styles.intro}>
        <h2 id="contact-title" className={`display ${styles.title}`}>
          {contact.title}
        </h2>
        <p className={styles.body}>{contact.body}</p>
      </div>

      <div className={styles.thread}>
        <p className={styles.timestamp}>
          <b>Today</b> {time}
        </p>
        <ul className={styles.messages} aria-live="polite">
          <li className={styles.incoming}>{contact.greeting}</li>
          <li className={styles.incoming}>{contact.prompt}</li>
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
            placeholder={`Message ${profile.firstName}`}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button type="submit" className={styles.send} disabled={!canSend}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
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

      <footer className={styles.footer}>
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <button type="button" className={styles.top} onClick={() => lenis?.scrollTo(0, { duration: 2.6 })}>
          <svg viewBox="0 0 24 30" width="12" height="15" aria-hidden>
            <path d="M6.5 13V9a5.5 5.5 0 0 1 11 0v4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="3" y="12.5" width="18" height="15" rx="4.5" fill="currentColor" />
          </svg>
          Back to the lock screen
        </button>
      </footer>
    </section>
  );
}

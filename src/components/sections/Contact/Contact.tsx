'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Avatar from '@/src/components/ui/Avatar';
import { contact, newTab, profile } from '@/src/content/site';
import { gsap } from '@/src/lib/gsap';
import {
  formatClock,
  prefersReducedMotion,
  useIsoLayoutEffect,
  useNow,
  usePrefersReducedMotion,
} from '@/src/lib/hooks';
import { relock } from '@/src/lib/jump';
import { getLenis } from '@/src/lib/scroll';
import Wallpaper from '../LockScreen/Wallpaper';
import styles from './Contact.module.css';

/**
 * A damped spring as an ease: off the mark quickly, then settling with under
 * 1% overshoot, which reads as weight rather than a wobble.
 */
function spring(damping: number, stiffness: number) {
  const omega = stiffness * Math.sqrt(1 - damping * damping);
  return (t: number) => {
    if (t >= 1) return 1;
    const decay = Math.exp(-damping * stiffness * t);
    return 1 - decay * (Math.cos(omega * t) + ((damping * stiffness) / omega) * Math.sin(omega * t));
  };
}

// Soft enough that the motion fills its tween (0.45 s to arrive, 0.35 s to send) instead of ending in a third of it.
const ARRIVE = spring(0.85, 7);
const FLY = spring(0.88, 7);

/** The composer's fill: a sent message leaves as part of the composer and turns azure on the way. */
const GLASS = 'rgba(12, 30, 80, 0.28)';

/** Keeps a new sentence's short first word off the end of a line ('I’ll' / 'write back.' reads as a stumble). */
const typeset = (text: string) => text.replace(/([.!?]\s+\S{1,4})\s/g, '$1\u00a0');

/** A profile link names the address it opens, the way the work index does. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Mostly in view: 60% of it is on screen, or it fills 60% of the screen when
 * it's taller than that (zoomed in, a short landscape screen), so it never waits forever.
 */
function mostlyShown(shown: number, height: number) {
  return height > 0 && shown >= 0.6 * Math.min(height, window.innerHeight);
}

/** Moves the page at once, through Lenis when it runs, so it knows the page grew and the triggers follow. */
function scrollPageBy(dy: number) {
  const lenis = getLenis();
  if (!lenis) {
    window.scrollBy(0, dy);
    return;
  }
  lenis.resize();
  lenis.scrollTo(window.scrollY + dy, { immediate: true, force: true });
}

type Status = 'idle' | 'sending' | 'opening' | 'fallback';

interface Flight {
  /** Where the typed text started, and the middle of its line. */
  x: number;
  y: number;
  /** The composer's top, which a send never moves. */
  composer: number;
  /** Everything above the composer, by its top before the new message pushed in. */
  tops: Map<HTMLElement, number>;
}

// Once per page load: the thread arrives once, and a missing address is reported once.
let arrived = false;
let warned = false;

/**
 * The page ends on a conversation with the account it opened on, under the
 * same sky. Sending hands the message to the visitor's email app, addressed
 * to Collin, and always offers the address in case no app opens.
 */
export default function Contact() {
  const now = useNow();
  const reducedMotion = usePrefersReducedMotion();
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  const threadRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const receiptRef = useRef<HTMLSpanElement>(null);
  const addressRef = useRef<HTMLAnchorElement>(null);
  const motion = useRef<gsap.Context | null>(null);
  const arrival = useRef<gsap.core.Timeline | null>(null);
  const flight = useRef<Flight | null>(null);
  const flying = useRef<gsap.core.Timeline | null>(null);
  const timers = useRef({ send: [] as number[], copy: 0 });
  /** Messages sent since the email app last opened: a quick follow-up goes in the same email. */
  const unsent = useRef<string[]>([]);

  const canSend = Boolean(profile.email) && draft.trim().length > 0;
  const links = [profile.linkedin, profile.github].filter(Boolean);
  const lastSent = sent.length - 1;
  const year = now?.getFullYear();

  // One context for the motion this section starts on its own, reverted with it.
  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {});
    motion.current = ctx;
    const pending = timers.current;
    return () => {
      ctx.revert();
      pending.send.forEach(timer => window.clearTimeout(timer));
      window.clearTimeout(pending.copy);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development' || profile.email || warned) return;
    warned = true;
    console.warn('Contact can’t send yet: profile.email in src/content/site.ts is empty.');
  }, []);

  // The two messages arrive the first time the thread is mostly in view. They're
  // in the server HTML, so they only hide once this effect is here to bring them back.
  useIsoLayoutEffect(() => {
    const thread = threadRef.current;
    const list = listRef.current;
    if (!thread || !list || arrived || prefersReducedMotion()) return;
    const box = thread.getBoundingClientRect();
    if (mostlyShown(Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0), box.height)) return;
    const bubbles = list.querySelectorAll<HTMLElement>('[data-from="them"]');
    const ctx = gsap.context(() => {
      gsap.set(bubbles, { opacity: 0, scale: 0.94, y: 8 });
    });
    const observer = new IntersectionObserver(
      entries => {
        const seen = entries.some(e => mostlyShown(e.intersectionRect.height, e.boundingClientRect.height));
        if (!arrived && !seen) return;
        observer.disconnect();
        // A message sent first has already shown them.
        if (arrived) return;
        arrived = true;
        ctx.add(() => {
          const tl = gsap.timeline();
          bubbles.forEach((bubble, i) => {
            tl.to(bubble, { opacity: 1, duration: 0.15, ease: 'none' }, i * 0.35);
            tl.to(bubble, { scale: 1, y: 0, duration: 0.45, ease: ARRIVE }, i * 0.35);
          });
          tl.set(bubbles, { clearProps: 'opacity,transform' });
          arrival.current = tl;
        });
      },
      { threshold: [0.2, 0.4, 0.6] }
    );
    observer.observe(thread);
    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, [reducedMotion]);

  // The sent message leaves from where its text was typed, turning from the
  // composer's glass to azure, while everything above it moves up to make room.
  // Its last line starts on the field's line, so a long message rises out of the
  // composer instead of hanging over the links below it.
  useIsoLayoutEffect(() => {
    const from = flight.current;
    flight.current = null;
    const bubble = listRef.current?.lastElementChild as HTMLElement | null;
    const composer = composerRef.current;
    if (!from || !bubble || !composer) return;

    // A thread taller than the screen grows the page below it instead; the page
    // follows, so the composer and the status stay where the visitor is looking.
    const grew = composer.getBoundingClientRect().top - from.composer;
    if (grew > 0.5) scrollPageBy(grew);
    if (prefersReducedMotion()) return;

    motion.current?.add(() => {
      const tl = gsap.timeline({ onComplete: () => bubble.removeAttribute('data-flying') });
      from.tops.forEach((top, el) => {
        const dy = top - el.getBoundingClientRect().top;
        if (Math.abs(dy) < 0.5) return;
        tl.fromTo(el, { y: dy }, { y: 0, duration: 0.35, ease: FLY, clearProps: 'transform' }, 0);
      });

      const box = bubble.getBoundingClientRect();
      const style = getComputedStyle(bubble);
      const line = box.bottom - parseFloat(style.paddingBottom) - parseFloat(style.lineHeight) / 2;
      bubble.setAttribute('data-flying', '');
      tl.fromTo(
        bubble,
        { x: from.x - box.left - parseFloat(style.paddingLeft), y: from.y - line },
        { x: 0, y: 0, duration: 0.35, ease: FLY, clearProps: 'transform' },
        0
      );
      tl.fromTo(
        bubble,
        { backgroundColor: GLASS },
        { backgroundColor: style.backgroundColor, duration: 0.3, ease: 'power1.inOut', clearProps: 'backgroundColor' },
        0
      );
      // The placeholder comes back once the message has cleared it.
      tl.fromTo(composer, { '--hint': 0 }, { '--hint': 1, duration: 0.15, ease: 'none', clearProps: '--hint' }, 0.2);
      flying.current = tl;
    });
  }, [sent.length]);

  // Status lines cut out and fade in, so the old line is gone before the new one arrives.
  useIsoLayoutEffect(() => {
    const receipt = receiptRef.current;
    if (!receipt || (status !== 'opening' && status !== 'fallback')) return;
    motion.current?.add(() => {
      gsap.fromTo(receipt, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none', clearProps: 'opacity' });
    });
  }, [status]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    const input = inputRef.current;
    const thread = threadRef.current;
    const composer = composerRef.current;
    if (!text || !profile.email || !input || !thread || !composer) return;

    // Anything still moving lands first, so the measurements below are of a settled thread.
    arrival.current?.progress(1);
    flying.current?.progress(1);
    if (!arrived) {
      arrived = true;
      gsap.set(thread.querySelectorAll('[data-from="them"]'), { clearProps: 'opacity,transform' });
    }

    const box = input.getBoundingClientRect();
    const tops = new Map<HTMLElement, number>();
    thread.querySelectorAll<HTMLElement>('[data-shift]').forEach(el => tops.set(el, el.getBoundingClientRect().top));
    flight.current = {
      x: box.left + parseFloat(getComputedStyle(input).paddingLeft),
      y: box.top + box.height / 2,
      composer: composer.getBoundingClientRect().top,
      tops,
    };

    // The button disables itself once the draft clears; keep keyboard focus where typing continues.
    if (document.activeElement === sendRef.current) input.focus({ preventScroll: true });
    setSent(messages => [...messages, text]);
    setDraft('');
    setStatus('sending');
    setCopied(false);

    // A second message inside the wait replaces the pending hand-off, so the email carries both.
    unsent.current.push(text);
    const pending = timers.current.send;
    pending.forEach(timer => window.clearTimeout(timer));
    pending.length = 0;
    pending.push(
      window.setTimeout(() => {
        const body = unsent.current.join('\n\n');
        unsent.current = [];
        window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(contact.subject)}&body=${encodeURIComponent(body)}`;
        setStatus('opening');
      }, 600),
      // There's no telling whether a mail app opened, so the address is always offered.
      window.setTimeout(() => setStatus('fallback'), 1800)
    );
  };

  const copyAddress = () => {
    const done = () => {
      setCopied(true);
      window.clearTimeout(timers.current.copy);
      timers.current.copy = window.setTimeout(() => setCopied(false), 2000);
    };
    // Without the clipboard API, select the address so the visitor can copy it.
    const select = () => {
      if (addressRef.current) window.getSelection()?.selectAllChildren(addressRef.current);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(profile.email).then(done, select);
    else select();
  };

  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      {/* The sky holds the header legible (its light away, its blue deep), wherever it drifts */}
      <Wallpaper className={styles.wallpaper} holdRef={headerRef} />
      <div className={styles.grain} aria-hidden />

      <h2 id="contact-title" className={`display ${styles.title}`}>
        {contact.title}
      </h2>

      <div ref={threadRef} className={styles.thread}>
        <div ref={headerRef} className={styles.header} data-shift>
          <Avatar size={40} className={styles.avatar} />
          <p className={styles.name}>{profile.firstName}</p>
          <p className={styles.timestamp} data-ready={now ? '' : undefined}>
            <b>{contact.today}</b> {now ? formatClock(now, true) : null}
          </p>
        </div>

        <ol ref={listRef} className={styles.messages}>
          {contact.messages.map((message, i) => (
            <li
              key={message}
              className={`${styles.bubble} ${styles.them}`}
              data-from="them"
              data-shift
              data-tail={i === contact.messages.length - 1 ? '' : undefined}
            >
              {typeset(message)}
            </li>
          ))}
          {sent.map((message, i) => (
            <li
              key={i}
              className={`${styles.bubble} ${styles.me}`}
              data-from="me"
              data-shift
              data-tail={i === lastSent ? '' : undefined}
            >
              {message}
            </li>
          ))}
        </ol>

        {/* Its line opens with the first send (the flight carries the thread up), so a
            status never moves anything and the thread rests lower until then.
            Screen readers hear each status. */}
        <p className={styles.receipt} data-active={status === 'idle' ? undefined : ''} aria-live="polite">
          {/* Each status fades in inside the line, so the sky deepened behind the line holds still */}
          <span ref={receiptRef}>
            {status === 'opening' ? contact.receipt : null}
            {status === 'fallback' ? (
              <>
                {contact.fallback}{' '}
                <button type="button" className={styles.copy} onClick={copyAddress}>
                  <span data-shown={copied ? undefined : ''}>{contact.copy}</span>
                  <span data-shown={copied ? '' : undefined}>{contact.copied}</span>
                </button>
              </>
            ) : null}
          </span>
        </p>

        <form ref={composerRef} className={styles.composer} onSubmit={send}>
          <label htmlFor="contact-message" className="visually-hidden">
            {contact.placeholder}
          </label>
          <input
            ref={inputRef}
            id="contact-message"
            className={styles.input}
            value={draft}
            onChange={event => setDraft(event.target.value)}
            placeholder={contact.placeholder}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button
            ref={sendRef}
            type="submit"
            className={styles.send}
            disabled={!canSend}
            aria-label={contact.send}
            // A click keeps focus (and the phone keyboard) in the field.
            onMouseDown={event => event.preventDefault()}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
              <path
                d="M12 19V5M6 11l6-6 6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>

        {profile.email || links.length > 0 ? (
          <ul className={styles.links}>
            {profile.email ? (
              <li className={styles.address}>
                <a ref={addressRef} href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </li>
            ) : null}
            {links.map(href => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer">
                  {hostOf(href)}
                  <span className="visually-hidden"> {newTab}</span>
                  <svg className={styles.arrow} viewBox="0 0 10 10" aria-hidden>
                    <path
                      d="M2.5 7.5l5-5M3.6 2.5h3.9v3.9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <footer className={styles.footer}>
        <p>
          {['©', year, profile.name].filter(Boolean).join(' ')}
          <span className={styles.dot} aria-hidden>
            ·
          </span>
          <button type="button" className={styles.relock} onClick={relock}>
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
              <path
                d="M3.75 5.5V3.9a2.25 2.25 0 0 1 4.5 0v1.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <rect x="2.25" y="5.25" width="7.5" height="5.5" rx="1.5" fill="currentColor" />
            </svg>
            {contact.relock}
          </button>
        </p>
      </footer>
    </section>
  );
}

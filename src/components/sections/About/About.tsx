'use client';

import { Fragment, useRef } from 'react';
import { gsap } from '@/src/lib/gsap';
import { useIsoLayoutEffect, usePrefersReducedMotion } from '@/src/lib/hooks';
import AppIcon from '@/src/components/ui/AppIcon';
import { about, brands, type BrandId } from '@/src/content/site';
import styles from './About.module.css';

type Part = string | { brand: BrandId; label?: string };

/** The statement doubles as the client list: every company is a chip in the sentence. */
const STATEMENT: Part[] = [
  'I’m Collin, a senior mobile engineer at ',
  { brand: 'henri' },
  ', building the app apartment residents use to pay rent, let guests in and meet their neighbors. Before that, at ',
  { brand: 'fivepack' },
  ', I built software for ',
  { brand: 'american' },
  ', the ',
  { brand: 'fred' },
  ', ',
  { brand: 'taxact' },
  ', ',
  { brand: 'consumer' },
  ' and ',
  { brand: 'bilfinger' },
  '.',
];

export default function About() {
  const statementRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useIsoLayoutEffect(() => {
    const el = statementRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            end: 'bottom 52%',
            scrub: true,
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="about" className={styles.about} data-tone="light" aria-labelledby="about-title">
      <h2 id="about-title" className="visually-hidden">
        About Collin
      </h2>
      <p ref={statementRef} className={styles.statement}>
        {STATEMENT.map((part, i) =>
          typeof part === 'string' ? (
            <Words key={i} text={part} />
          ) : (
            <Brand key={i} id={part.brand} label={part.label} />
          )
        )}
      </p>

      <dl className={styles.facts}>
        {about.facts.map((fact) => (
          <div key={fact.label} className={styles.fact}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** An inline app icon that never gets separated from the first word of the name. */
function Brand({ id, label }: { id: BrandId; label?: string }) {
  const [first, ...rest] = (label ?? brands[id].name).split(' ');
  return (
    <span className={styles.brand} data-word>
      <span className={styles.brandLead}>
        <AppIcon id={id} size={40} className={styles.brandIcon} />
        {first}
      </span>
      {rest.length ? ` ${rest.join(' ')}` : null}
    </span>
  );
}

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((chunk, i) =>
        /^\s+$/.test(chunk) || chunk === '' ? (
          <Fragment key={i}>{chunk}</Fragment>
        ) : (
          <span key={i} data-word>
            {chunk}
          </span>
        )
      )}
    </>
  );
}

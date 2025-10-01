'use client';

import { useRef } from 'react';
import { useLenis } from 'lenis/react';
import styles from './AboutMe.module.css';

const aboutCards = [
  {
    title: 'Professional Background',
    description:
      'Full-stack developer with 5+ years experience building scalable web and mobile applications. Passionate about creating elegant solutions to complex problems.',
    name: 'Experience',
    initials: 'PB',
    color: '#bcffbb',
  },
  {
    title: 'Development Philosophy',
    description:
      'I believe in writing clean, maintainable code that prioritizes user experience and performance. Every line of code should serve a purpose.',
    name: 'Philosophy',
    initials: 'DP',
    color: '#bbd2ff',
  },
  {
    title: 'Current Focus',
    description:
      "I'm currently exploring the intersection of AI and web development, building intelligent applications that enhance user workflows and productivity.",
    name: 'Focus',
    initials: 'CF',
    color: '#f5ffbb',
  },
  {
    title: 'Beyond Code',
    description:
      'When not coding, youll find me exploring new technologies, contributing to open-source projects, and sharing knowledge with the developer community.',
    name: 'Interests',
    initials: 'BC',
    color: '#ffbbf0',
  },
];

export default function AboutMe() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);

  useLenis((lenis) => {
    if (!sectionRef.current || !cardsRef.current) return;

    const section = sectionRef.current;
    const cardsContainer = cardsRef.current;
    const cardElements = cardsContainer.querySelectorAll('li');

    const viewportHeight = window.innerHeight;
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const scrollY = lenis?.scroll || window.scrollY || 0;

    // Jeton's approach: The cards container scrolls naturally with the page
    // The animation progress is based on how far you've scrolled THROUGH the section
    // Cards should cascade as the section moves through the viewport

    const sectionRect = section.getBoundingClientRect();
    const sectionTopInViewport = sectionRect.top;

    // Calculate progress: 0 when section enters, 1 when it exits
    // Animation happens while section is visible in viewport
    let progress = 0;

    // Start animation when section reaches center of viewport
    // Complete when section has mostly scrolled past
    if (sectionTopInViewport < viewportHeight * 0.5 && sectionTopInViewport > -sectionHeight) {
      // Map the range: top at 50vh → progress 0, top at -sectionHeight → progress 1
      const animationStart = viewportHeight * 0.5;
      const animationEnd = -sectionHeight * 0.5;
      const currentPosition = sectionTopInViewport;
      progress = (animationStart - currentPosition) / (animationStart - animationEnd);
      progress = Math.max(0, Math.min(1, progress));
    } else if (sectionTopInViewport <= -sectionHeight * 0.5) {
      progress = 1;
    }

    // Exact Jeton values: At progress 0, cards are stacked (negative Y)
    // At progress 1, cards are cascaded (Y = 0)
    const animations = [
      // Card 1 - never moves
      { y: 0, scale: 1 },
      // Card 2 - starts at -140, ends at 0
      { y: -140 * (1 - progress), scale: 0.93 + 0.07 * progress },
      // Card 3 - starts at -327, ends at 0
      { y: -327 * (1 - progress), scale: 0.86 + 0.14 * progress },
      // Card 4 - starts at -539, ends at 0
      { y: -539 * (1 - progress), scale: 0.79 + 0.21 * progress },
    ];

    cardElements.forEach((card, index) => {
      if (index >= animations.length) return;

      const anim = animations[index];
      let y = anim.y;
      let scale = anim.scale;
      let clipPath = 'none';

      // Apply clip-path to cards 3 and 4 when they're still stacked
      if (index >= 2 && progress < 0.7) {
        const clipInset = index === 2 ? 48 : 72;
        clipPath = `inset(${clipInset}px 0px 0px)`;
      }

      // Apply transform to the .card div, not the li
      const cardDiv = card.querySelector(`.${styles.card}`) as HTMLElement;
      if (cardDiv) {
        cardDiv.style.transform = `translate(0px, ${y}px) scale(${scale}, ${scale})`;
        cardDiv.style.clipPath = clipPath;
      }
    });
  });

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.background}>
        <div className={styles.backgroundOverlay} />
      </div>

      <div className={styles.container}>
        <h2 className={styles.heading}>About Me</h2>
      </div>

      <ul ref={cardsRef} className={styles.cards}>
        {aboutCards.map((card, index) => (
          <li key={index}>
            <div className={styles.card}>
              <p className={styles.cardTitle}>{card.title}</p>
              <p className={styles.cardDescription}>{card.description}</p>
              <div className={styles.cardFooter}>
                <span
                  className={styles.avatar}
                  style={{
                    '--color': '#360802',
                    '--background-color': card.color,
                  } as React.CSSProperties}
                >
                  <span className={styles.avatarText}>{card.initials}</span>
                </span>
                <span>{card.name}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import styles from './HeroIntroduction.module.css';

interface TaglineData {
  id: number;
  title: string;
  icon: React.ReactNode;
}

const HeroIntroduction = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [taglineProgress, setTaglineProgress] = useState(0);

  // Snippet data with transforms matching the original animation
  const snippets = [
    {
      src: 'https://picsum.photos/600/500?random=1&blur=1',
      alt: 'Deposit snippet',
      borderColor: 'peru',
      initialTransform: { x: -800, y: -800 }, // Off-screen but closer
      finalTransform: { x: 0, y: 0 }, // Stacked on top of each other
      width: 'clamp(140px, 122.138px + 100vw * 0.0458, 200px)',
      aspectRatio: '600/500'
    },
    {
      src: 'https://picsum.photos/660/684?random=2&blur=1',
      alt: 'Send snippet',
      borderColor: '#4169e1',
      initialTransform: { x: 800, y: -800 }, // Off-screen but closer
      finalTransform: { x: 0, y: 0 }, // Stacked on top of each other
      width: 'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
      aspectRatio: '660/684'
    },
    {
      src: 'https://picsum.photos/720/720?random=3&blur=1',
      alt: 'Pay snippet',
      borderColor: 'salmon',
      initialTransform: { x: 800, y: 800 }, // Off-screen but closer
      finalTransform: { x: 0, y: 0 }, // Stacked on top of each other
      width: 'clamp(168px, 146.55px + 100vw * 0.055, 240px)',
      aspectRatio: '720/720'
    },
    {
      src: 'https://picsum.photos/660/627?random=4&blur=1',
      alt: 'Exchange snippet',
      borderColor: 'plum',
      initialTransform: { x: -800, y: 800 }, // Off-screen but closer
      finalTransform: { x: 0, y: 0 }, // Stacked on top of each other
      width: 'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
      aspectRatio: '660/627'
    },
    {
      src: 'https://picsum.photos/660/660?random=5&blur=1',
      alt: 'Card snippet',
      borderColor: '#32cd32',
      initialTransform: { x: -1200, y: -400 }, // Further off-screen to prevent visibility
      finalTransform: { x: 0, y: 0 }, // Stacked on top of each other
      width: 'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
      aspectRatio: '660/660'
    },
  ];

  // Add, Send, Exchange taglines data matching the original design
  const taglines: TaglineData[] = [
    {
      id: 0,
      title: 'Add',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 4V20"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          <path
            d="M20 12L4 12"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      ),
    },
    {
      id: 1,
      title: 'Send',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M6.12591 12.8938C4.17366 12.243 3.19753 11.9177 2.91364 11.414C2.66784 10.9779 2.6558 10.4479 2.88155 10.0011C3.14227 9.48501 4.10262 9.11565 6.02331 8.37692L16.6505 4.28955C18.2467 3.67561 19.0449 3.36864 19.557 3.54086C20.0019 3.69045 20.3512 4.03967 20.5008 4.48457C20.673 4.99676 20.366 5.79488 19.7521 7.39113L15.6647 18.0183C14.926 19.939 14.5566 20.8993 14.0405 21.1601C13.5937 21.3858 13.0637 21.3738 12.6276 21.128C12.1239 20.8441 11.7986 19.8679 11.1478 17.9157L9.89234 14.1493L6.12591 12.8938ZM11.3434 13.7589L13.3641 19.8212L19.079 4.96264L4.22038 10.6775L10.2827 12.6983L14.0208 8.96015L15.0815 10.0208L11.3434 13.7589Z"
            fill="white"
          />
        </svg>
      ),
    },
    {
      id: 2,
      title: 'Exchange',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4.25 14.7502H18.9395L15.4456 19.1173L16.6169 20.0544L20.1107 15.6873C20.8965 14.7051 20.1973 13.2502 18.9395 13.2502L4.25 13.2502V14.7502Z"
            fill="white"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M19.75 9.2502H5.06047L8.55418 4.88307L7.38288 3.94602L3.88917 8.31316C3.10345 9.2953 3.80271 10.7502 5.06047 10.7502L19.75 10.7502V9.2502Z"
            fill="white"
          />
        </svg>
      ),
    },
  ];

  useLenis((lenis) => {
    if (!sectionRef.current) return;

    const section = sectionRef.current;
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const sectionHeight = rect.height;
    const viewportHeight = window.innerHeight;
    
    // Calculate scroll progress through the section with scroll hijacking
    // Speed up animation to complete earlier
    const scrollStart = sectionRef.current.offsetTop;
    const scrollDistance = window.innerHeight * 1.5; // Reduced from 2 to 1.5 for faster animation
    const currentScroll = window.scrollY;
    
    let progress = 0;
    if (currentScroll >= scrollStart + scrollDistance) {
      progress = 1; // Keep cards stacked even after scrolling past
    } else if (currentScroll >= scrollStart) {
      progress = (currentScroll - scrollStart) / scrollDistance;
    }

    // Apply smoother easing to the progress for better animation flow
    const easedProgress = progress < 0.5
      ? 2 * progress * progress // ease-in quadratic
      : 1 - Math.pow(-2 * progress + 2, 2) / 2; // ease-in-out cubic

    setProgress(easedProgress);

    // Taglines start appearing when header animation is 60% complete
    const taglineStart = 0.6; // Start taglines after 60% of animation
    const taglineProgressValue = Math.max(0, Math.min(1, (easedProgress - taglineStart) / (1 - taglineStart)));
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    setTaglineProgress(easeOutCubic(taglineProgressValue));
  });

  // Function to calculate snippet transform based on scroll progress
  const getSnippetTransform = (snippet: any, progress: number) => {
    // Ensure cards stay stacked at (0,0) once animation completes
    if (progress >= 1) {
      return { x: 0, y: 0 };
    }
    
    const x = snippet.initialTransform.x + (snippet.finalTransform.x - snippet.initialTransform.x) * progress;
    const y = snippet.initialTransform.y + (snippet.finalTransform.y - snippet.initialTransform.y) * progress;
    return { x, y };
  };

  return (
    <section ref={sectionRef} className={styles.heroIntroduction}>
      <header className={styles.header}>
        <div className={styles.stickySlot}>
          <div className={styles.title}>
            <h2 style={{
              transform: `scale(${2 - progress * 1.5})`, // Start at 2x, shrink to 0.5x
              transformOrigin: 'center',
              transition: 'transform 0.1s ease-out',
              opacity: 1
            }}>
              Unify your{'\n'}finances
            </h2>
          </div>
          
          {/* Snippets (Images) */}
          <ul className={styles.snippets}>
            {snippets.map((snippet, index) => {
              const transform = getSnippetTransform(snippet, progress);
              return (
                <li
                  key={index}
                  style={{
                    borderColor: snippet.borderColor,
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: snippet.width,
                    zIndex: index + 1,
                    transform: `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px)`,
                  }}
                >
                  <div className={styles.snippet}>
                    <img
                      src={snippet.src}
                      alt={snippet.alt}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        aspectRatio: snippet.aspectRatio,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </header>
      
      {/* Taglines with sticky scroll animation - separate from header */}
      <main className={styles.main}>
        <ul className={styles.taglines} style={{ '--items': taglines.length } as React.CSSProperties}>
          {taglines.map((tagline, index) => {
            const colors = ['#34c771', '#477ee9', '#fb2d54']; // Green, Blue, Red
            const color = colors[index];
            
            return (
              <li 
                key={tagline.id}
                className={styles.taglineItem}
                style={{
                  '--color': color,
                  '--index': index,
                  '--items': taglines.length,
                } as React.CSSProperties}
              >
                <div 
                  className={styles.taglineContent}
                  style={{
                    transform: `translate(0%, ${100 - taglineProgress * 100}%)`,
                    opacity: 0.8 + taglineProgress * 0.2,
                    transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
                  }}
                >
                  <div className={styles.iconCard} style={{ backgroundColor: color }}>
                    <span className={styles.icon}>
                      {tagline.icon}
                    </span>
                  </div>
                  <h3 className={styles.taglineTitle} style={{ color }}>
                    {tagline.title}
                  </h3>
                </div>
              </li>
            );
          })}
          <li className={styles.spacer}></li>
        </ul>
      </main>
    </section>
  );
};

export default HeroIntroduction;
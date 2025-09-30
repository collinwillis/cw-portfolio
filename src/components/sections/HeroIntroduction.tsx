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
  const [isMounted, setIsMounted] = useState(false);

  // Track when component has mounted to avoid hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);
  const [viewportSize, setViewportSize] = useState({ width: 1920, height: 1080 }); // Default fallback

  // Update viewport size on mount and resize
  useEffect(() => {
    const updateViewportSize = () => {
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    // Set initial size
    updateViewportSize();

    // Listen for resize events
    window.addEventListener('resize', updateViewportSize);
    return () => window.removeEventListener('resize', updateViewportSize);
  }, []);

  // Snippet data with transforms matching the original animation
  const snippets = [
    {
      src: 'https://picsum.photos/600/500?random=1&blur=1',
      alt: 'Deposit snippet',
      borderColor: 'peru',
      width: 'clamp(140px, 122.138px + 100vw * 0.0458, 200px)',
      aspectRatio: '600/500'
    },
    {
      src: 'https://picsum.photos/660/684?random=2&blur=1',
      alt: 'Send snippet',
      borderColor: '#4169e1',
      width: 'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
      aspectRatio: '660/684'
    },
    {
      src: 'https://picsum.photos/720/720?random=3&blur=1',
      alt: 'Pay snippet',
      borderColor: 'salmon',
      width: 'clamp(168px, 146.55px + 100vw * 0.055, 240px)',
      aspectRatio: '720/720'
    },
    {
      src: 'https://picsum.photos/660/627?random=4&blur=1',
      alt: 'Exchange snippet',
      borderColor: 'plum',
      width: 'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
      aspectRatio: '660/627'
    },
    {
      src: 'https://picsum.photos/660/660?random=5&blur=1',
      alt: 'Card snippet',
      borderColor: '#32cd32',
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

  // Cubic bezier function for smooth easing
  const cubicBezier = (x1: number, y1: number, x2: number, y2: number, t: number): number => {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    
    function sampleCurveX(t: number) {
      return ((ax * t + bx) * t + cx) * t;
    }
    
    function sampleCurveY(t: number) {
      return ((ay * t + by) * t + cy) * t;
    }
    
    function solveCurveX(x: number) {
       let t0, t1, t2, x2, d2, i;
       
       for (t2 = x, i = 0; i < 8; i++) {
         x2 = sampleCurveX(t2) - x;
         if (Math.abs(x2) < 1e-6) return t2;
         d2 = (3 * ax * t2 + 2 * bx) * t2 + cx;
         if (Math.abs(d2) < 1e-6) break;
         t2 = t2 - x2 / d2;
       }
      
      t0 = 0;
      t1 = 1;
      t2 = x;
      
      if (t2 < t0) return t0;
      if (t2 > t1) return t1;
      
      while (t0 < t1) {
        x2 = sampleCurveX(t2);
        if (Math.abs(x2 - x) < 1e-6) return t2;
        if (x > x2) t0 = t2;
        else t1 = t2;
        t2 = (t1 - t0) * 0.5 + t0;
      }
      
      return t2;
    }
    
    return sampleCurveY(solveCurveX(t));
  };

  useLenis((lenis) => {
    if (!sectionRef.current) return;

    const section = sectionRef.current;
    const sectionTop = section.offsetTop;
    const viewportHeight = window.innerHeight;
    const scrollY = lenis?.scroll || 0;
    
    // Calculate scroll-based progress
    // Start animation only when fully on the section (no buffer)
    const scrollStart = sectionTop;
    const scrollDistance = viewportHeight * 1.8; // Covers most of the 200vh section
    const progress = Math.max(0, Math.min(1, (scrollY - scrollStart) / scrollDistance));
    
    // Use proper cubic-bezier easing to match original
    const easedProgress = cubicBezier(0.2, 0, 0, 1, progress);
    setProgress(easedProgress);

    // Taglines animation starts when snippets are 50% complete
    const taglineStart = 0.5;
    const taglineProgressValue = Math.max(0, Math.min(1, (easedProgress - taglineStart) / (1 - taglineStart)));
    setTaglineProgress(taglineProgressValue);
  });

  // Function to calculate snippet transform using viewport-relative positioning
  const getSnippetTransform = (snippet: any, progress: number) => {
    // Get current viewport dimensions (only on client side after mount)
    if (!isMounted) return { x: 0, y: 0 };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    
    // Calculate positions that place cards just outside the viewport
    // Based on the original relative positioning but scaled to viewport
    const viewportOffsets = [
      { x: -vw * 0.6, y: -vh * 0.4 },    // Snippet 1: Left and up, just outside
      { x: vw * 0.6, y: -vh * 0.45 },    // Snippet 2: Right and up, just outside
      { x: vw * 0.65, y: vh * 0.5 },     // Snippet 3: Right and down, just outside
      { x: -vw * 0.55, y: vh * 0.55 },   // Snippet 4: Left and down, just outside
      { x: -vw * 0.5, y: -vh * 0.1 },    // Snippet 5: Left, slightly up, just outside
    ];
    
    const index = snippets.indexOf(snippet);
    const offset = viewportOffsets[index] || { x: 0, y: 0 };
    
    // Animate from viewport edge offset to center (0,0)
    const x = offset.x * (1 - progress);
    const y = offset.y * (1 - progress);
    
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
              const zIndexes = [5, 4, 2, 5, 3]; // Match original z-index values
              return (
                <li
                  key={index}
                  style={{
                    borderColor: snippet.borderColor,
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: snippet.width,
                    zIndex: zIndexes[index],
                    transform: `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px)`,
                    opacity: progress > 0 ? 1 : 0, // Match original: snippets start invisible
                    transition: 'opacity 0.1s ease-out, transform 0.1s ease-out',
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
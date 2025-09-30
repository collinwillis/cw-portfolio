'use client';

import React, { useRef, useMemo, useCallback } from 'react';
import { snippetsData, taglinesData } from './data';
import { SNIPPET_Z_INDEXES } from './constants';
import { getSnippetTransform } from './utils';
import { useViewportSize, useMountedState, useScrollAnimation } from './hooks';
import { SnippetItem, TaglineItem, AnimatedTitle } from './components';
import styles from './HeroIntroduction.module.css';

const HeroIntroduction: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportSize = useViewportSize();
  const isMounted = useMountedState();
  const { progress, taglineProgress } = useScrollAnimation(sectionRef);

  // Memoize snippet transforms to avoid recalculation on every render
  const snippetTransforms = useMemo(() => {
    return snippetsData.map((snippet) =>
      getSnippetTransform(snippetsData, snippet, progress, viewportSize, isMounted)
    );
  }, [progress, viewportSize, isMounted]);

  // Memoized render functions for performance
  const renderSnippets = useCallback(() => {
    return snippetsData.map((snippet, index) => (
      <SnippetItem
        key={index}
        snippet={snippet}
        index={index}
        transform={snippetTransforms[index]}
        progress={progress}
        zIndex={SNIPPET_Z_INDEXES[index]}
      />
    ));
  }, [snippetTransforms, progress]);

  const renderTaglines = useCallback(() => {
    return taglinesData.map((tagline, index) => (
      <TaglineItem
        key={tagline.id}
        tagline={tagline}
        index={index}
        taglineProgress={taglineProgress}
        totalItems={taglinesData.length}
      />
    ));
  }, [taglineProgress]);

  return (
    <section ref={sectionRef} className={styles.heroIntroduction}>
      <header className={styles.header}>
        <div className={styles.stickySlot}>
          <AnimatedTitle progress={progress} />
          
          {/* Snippets (Images) */}
          <ul className={styles.snippets}>
            {renderSnippets()}
          </ul>
        </div>
      </header>
      
      {/* Taglines with sticky scroll animation */}
      <main className={styles.main}>
        <ul 
          className={styles.taglines} 
          style={{ '--items': taglinesData.length } as React.CSSProperties}
        >
          {renderTaglines()}
          <li className={styles.spacer}></li>
        </ul>
      </main>
    </section>
  );
};

export default React.memo(HeroIntroduction);
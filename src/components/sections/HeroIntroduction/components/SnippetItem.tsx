import React from 'react';
import { SnippetData, Transform } from '../types';
import { ANIMATION_CONFIG } from '../constants';
import styles from '../HeroIntroduction.module.css';

interface SnippetItemProps {
  snippet: SnippetData;
  index: number;
  transform: Transform;
  progress: number;
  zIndex: number;
}

const SnippetItem: React.FC<SnippetItemProps> = ({
  snippet,
  index,
  transform,
  progress,
  zIndex,
}) => {
  // Width for each snippet card
  const widths = [
    'clamp(140px, 122.138px + 100vw * 0.0458, 200px)',
    'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
    'clamp(168px, 146.55px + 100vw * 0.055, 240px)',
    'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
    'clamp(154px, 134.344px + 100vw * 0.0504, 220px)',
  ];

  return (
    <li
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: widths[index] || widths[0],
        zIndex,
        transform: `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px)`,
        opacity: Math.min(1, progress * 2), // Gradual opacity based on progress
        // No transition for direct scroll response
      }}
    >
      <div className={styles.snippetCard}>
        {snippet.content}
      </div>
    </li>
  );
};

export default React.memo(SnippetItem);
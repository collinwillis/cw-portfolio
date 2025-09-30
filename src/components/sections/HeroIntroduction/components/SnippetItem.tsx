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
  // Responsive widths for each card
  const getCardDimensions = () => {
    const baseWidths = [180, 200, 220, 200, 200];
    const baseHeights = [90, 100, 110, 100, 100];

    // Use viewport-based sizing for responsive design
    const width = `clamp(${baseWidths[index] * 0.6}px, ${baseWidths[index] * 0.01}vw + ${baseWidths[index] * 0.5}px, ${baseWidths[index]}px)`;
    const height = `clamp(${baseHeights[index] * 0.6}px, ${baseHeights[index] * 0.01}vw + ${baseHeights[index] * 0.5}px, ${baseHeights[index]}px)`;

    return { width, height };
  };

  const { width, height } = getCardDimensions();

  // Smooth opacity animation
  const opacity = progress > 0 ? Math.min(1, progress * 1.5) : 0;

  return (
    <li
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width,
        height,
        zIndex,
        transform: `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px)`,
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      <div className={styles.snippetCard}>
        {snippet.content}
      </div>
    </li>
  );
};

export default React.memo(SnippetItem);
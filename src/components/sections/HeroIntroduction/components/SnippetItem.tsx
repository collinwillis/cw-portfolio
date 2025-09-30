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
  // Responsive widths matching Jeton's card proportions
  const getCardDimensions = () => {
    // Match Jeton's sizing: varied widths for visual interest
    const baseWidths = [200, 220, 240, 200, 220];
    const baseHeights = [120, 130, 140, 120, 130];

    // Use viewport-based sizing for responsive design with Jeton's clamp values
    const width = `clamp(${baseWidths[index] * 0.7}px, ${baseWidths[index] * 0.0458}vw + ${baseWidths[index] * 0.61}px, ${baseWidths[index]}px)`;
    const height = `clamp(${baseHeights[index] * 0.7}px, ${baseHeights[index] * 0.0458}vw + ${baseHeights[index] * 0.61}px, ${baseHeights[index]}px)`;

    return { width, height };
  };

  const { width, height } = getCardDimensions();

  // Faster opacity animation - fully visible by 30% progress
  // Start with 0 opacity when progress is 0 (like Jeton)
  // Use a steeper curve for quicker reveal
  const opacity = progress === 0 ? 0 : Math.min(1, Math.pow(progress * 2.5, 0.8));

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
        transition: 'opacity 0.3s ease-out', // Smooth opacity transition
      }}
    >
      <div className={styles.snippetCard}>
        {snippet.content}
      </div>
    </li>
  );
};

export default React.memo(SnippetItem);
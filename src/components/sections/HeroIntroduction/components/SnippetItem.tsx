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
  // Card dimensions - premium proportions with more refined shapes like Jeton
  const getCardDimensions = () => {
    // More refined proportions for premium feel - closer to golden ratio and varied sizes
    // Inspired by Jeton's sophisticated card layout
    const cardConfigs = [
      { width: 340, height: 260 }, // American Airlines - wider premium rectangle
      { width: 280, height: 340 }, // Federal Reserve - elegant tall card
      { width: 320, height: 280 }, // TaxAct - balanced rectangle
      { width: 260, height: 320 }, // Consumer Direct - tall and narrow
      { width: 300, height: 300 }, // Bilfinger - perfect square for balance
    ];

    const config = cardConfigs[index];
    
    // Responsive sizing that scales with viewport
    const width = `clamp(${config.width * 0.6}px, ${config.width * 0.018}vw + ${config.width * 0.7}px, ${config.width * 1.2}px)`;
    const height = `clamp(${config.height * 0.6}px, ${config.height * 0.018}vw + ${config.height * 0.7}px, ${config.height * 1.2}px)`;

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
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
    // Premium card dimensions with better aspect ratios for content
    const cardConfigs = [
      { width: 360, height: 260 }, // American Airlines - wide flight card (increased height)
      { width: 320, height: 280 }, // Federal Reserve - chart card (increased height)
      { width: 300, height: 360 }, // TaxAct - tall refund card
      { width: 340, height: 300 }, // Consumer Direct - loan details card
      { width: 380, height: 280 }, // Bilfinger - project dashboard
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
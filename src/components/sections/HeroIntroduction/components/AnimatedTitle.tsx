import React from 'react';
import { ANIMATION_CONFIG } from '../constants';
import styles from '../HeroIntroduction.module.css';

interface AnimatedTitleProps {
  progress: number;
}

const AnimatedTitle: React.FC<AnimatedTitleProps> = ({ progress }) => {
  const scale = ANIMATION_CONFIG.SCALE_START - progress * (ANIMATION_CONFIG.SCALE_START - ANIMATION_CONFIG.SCALE_END);

  return (
    <div className={styles.title}>
      <h2
        style={{
          transform: `scale(${scale}, ${scale})`, // Use both X and Y scale like Jeton
          transformOrigin: 'center center',
          // No transition for immediate scroll-based response
          opacity: 1,
          fontSize: 'clamp(1.25rem, 3vw + 0.5rem, 6rem) !important', // Balanced scaling for all screen sizes
          lineHeight: '1.05 !important', // Very tight line height for mobile
          paddingBottom: '0 !important', // Remove padding that might cause cutoff
          margin: '0 !important', // Remove any margin that might cause cutoff
          color: '#1f2937 !important', // Better UI black (gray-800)
        }}
      >
        Building <span style={{ color: '#3b82f6' }}>tomorrow's</span>{'\n'}solutions
      </h2>
    </div>
  );
};

export default React.memo(AnimatedTitle);
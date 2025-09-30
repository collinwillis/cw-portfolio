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
          opacity: 1
        }}
      >
        Unify your{'\n'}finances
      </h2>
    </div>
  );
};

export default React.memo(AnimatedTitle);
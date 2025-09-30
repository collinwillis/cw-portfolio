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
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          transition: `transform ${ANIMATION_CONFIG.TRANSITION_DURATION} ${ANIMATION_CONFIG.EASING}`,
          opacity: 1
        }}
      >
        Trusted by{'\n'}Industry Leaders
      </h2>
    </div>
  );
};

export default React.memo(AnimatedTitle);
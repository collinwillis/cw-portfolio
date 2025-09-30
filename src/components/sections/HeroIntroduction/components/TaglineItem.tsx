import React from 'react';
import { TaglineData } from '../types';
import { ANIMATION_CONFIG, TAGLINE_COLORS } from '../constants';
import styles from '../HeroIntroduction.module.css';

interface TaglineItemProps {
  tagline: TaglineData;
  index: number;
  taglineProgress: number;
  totalItems: number;
}

const TaglineItem: React.FC<TaglineItemProps> = ({
  tagline,
  index,
  taglineProgress,
  totalItems,
}) => {
  const color = TAGLINE_COLORS[index];

  return (
    <li 
      key={tagline.id}
      className={styles.taglineItem}
      style={{
        '--color': color,
        '--index': index,
        '--items': totalItems,
      } as React.CSSProperties}
    >
      <div 
        className={styles.taglineContent}
        style={{
          transform: `translate(0%, ${100 - taglineProgress * 100}%)`,
          opacity: 0.8 + taglineProgress * 0.2,
          transition: `transform ${ANIMATION_CONFIG.TAGLINE_TRANSITION_DURATION} ${ANIMATION_CONFIG.EASING}, opacity ${ANIMATION_CONFIG.TAGLINE_TRANSITION_DURATION} ${ANIMATION_CONFIG.EASING}`,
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
};

export default React.memo(TaglineItem);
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
          transform: `translate(0%, ${100 - Math.min(100, Math.max(0, (taglineProgress - index * 0.15) * 400))}%)`,
          opacity: 0.8 + Math.min(0.2, Math.max(0, (taglineProgress - index * 0.15) * 0.8)),
          willChange: 'transform, opacity',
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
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
  return (
    <li
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: '380px',
        height: '160px',
        zIndex,
        transform: `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px)`,
        opacity: progress > 0 ? 1 : 0,
        transition: `opacity ${ANIMATION_CONFIG.TRANSITION_DURATION} ${ANIMATION_CONFIG.EASING}, transform ${ANIMATION_CONFIG.TRANSITION_DURATION} ${ANIMATION_CONFIG.EASING}`,
      }}
    >
      <div
        className={styles.snippetCard}
        style={{
          width: '380px',
          height: '180px',
        }}
      >
        <div className={styles.snippetContent}>
          {snippet.content}
        </div>
      </div>
    </li>
  );
};

export default React.memo(SnippetItem);
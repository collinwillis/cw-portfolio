'use client';

import React from 'react';
import styles from './LandingHero.module.css';

const LandingHero: React.FC = () => {
  return (
    <header className={styles.commonHeader} data-layout="full">
      <div className={styles.background}>
        <video
          className={styles.videoAsset}
          src="https://jetonbucket.fra1.cdn.digitaloceanspaces.com/jeton/2024-08-08T10-52-53.656Z-jeton-homepage-mobile2.mp4#t=0.01"
          width="3840"
          height="2160"
          loop
          muted
          playsInline
          preload="metadata"
          autoPlay
        />
      </div>
      
      <div className={styles.mainRow}>
        <div className={styles.titleColumn}>
          <h1 className={styles.title}>
            One app for all needs
          </h1>
        </div>
        
        <div className={styles.subtitleColumn}>
          <p className={styles.subtitle}>Single account for all your payments.</p>
          
          <div className={styles.appButtons}>
            <a
              href="https://apps.apple.com/us/app/jeton/id6499320378"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.appButton}
              aria-label="Download on App Store"
            >
              <img
                src="/images/app-button/app-store-neutral.svg"
                alt="Download on App Store"
              />
            </a>
            
            <a
              href="https://play.google.com/store/apps/details?id=com.jeton.app"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.appButton}
              aria-label="Get it on Google Play"
            >
              <img
                src="/images/app-button/google-play-neutral.svg"
                alt="Get it on Google Play"
              />
            </a>
          </div>
        </div>
      </div>
      
      <button className={styles.scrollHint}>
        <div className={styles.scrollContent}>
          <span className={styles.coinDrop}>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </span>
          <span>Scroll</span>
        </div>
      </button>
    </header>
  );
};

export default LandingHero;
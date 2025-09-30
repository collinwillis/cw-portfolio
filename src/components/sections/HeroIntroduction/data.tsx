import React from 'react';
import { SnippetData, TaglineData } from './types';
import styles from './HeroIntroduction.module.css';

export const snippetsData: SnippetData[] = [
  {
    id: 1,
    content: (
      <div className={styles.snippetContent} data-company="american-airlines">
        <div className={styles.cardHeader}>
          <div className={styles.logoContainer}>
            <img src="/images/companies/png/american_airlines.png" alt="American Airlines" />
          </div>
          <div className={styles.companyInfo}>
            <h3 className={styles.companyName}>American Airlines</h3>
            <p className={styles.companyDescription}>Full-Stack Developer</p>
          </div>
        </div>
        <div className={styles.techStack}>
          <span className={styles.techBadge}>NextJS</span>
          <span className={styles.techBadge}>Spring</span>
        </div>
      </div>
    ),
    delay: 0,
  },
  {
    id: 2,
    content: (
      <div className={styles.snippetContent} data-company="taxact">
        <div className={styles.cardHeader}>
          <div className={styles.logoContainer}>
            <img src="/images/companies/png/taxact.svg" alt="TaxAct" />
          </div>
          <div className={styles.companyInfo}>
            <h3 className={styles.companyName}>TaxAct</h3>
            <p className={styles.companyDescription}>Mobile Developer</p>
          </div>
        </div>
        <div className={styles.techStack}>
          <span className={styles.techBadge}>Flutter</span>
          <span className={styles.techBadge}>Firebase</span>
        </div>
      </div>
    ),
    delay: 200,
  },
  {
    id: 3,
    content: (
      <div className={styles.snippetContent} data-company="consumer-direct">
        <div className={styles.cardHeader}>
          <div className={styles.logoContainer}>
            <img src="/images/companies/png/consumer_direct.png" alt="Consumer Direct" />
          </div>
          <div className={styles.companyInfo}>
            <h3 className={styles.companyName}>Consumer Direct</h3>
            <p className={styles.companyDescription}>Backend Engineer</p>
          </div>
        </div>
        <div className={styles.techStack}>
          <span className={styles.techBadge}>Java</span>
          <span className={styles.techBadge}>Spring</span>
          <span className={styles.techBadge}>AWS</span>
        </div>
      </div>
    ),
    delay: 400,
  },
  {
    id: 4,
    content: (
      <div className={styles.snippetContent} data-company="fred">
        <div className={styles.cardHeader}>
          <div className={styles.logoContainer}>
            <img src="/images/companies/png/FRED.png" alt="FRED" />
          </div>
          <div className={styles.companyInfo}>
            <h3 className={styles.companyName}>FRED - St. Louis Fed</h3>
            <p className={styles.companyDescription}>Data Engineer</p>
          </div>
        </div>
        <div className={styles.techStack}>
          <span className={styles.techBadge}>Python</span>
          <span className={styles.techBadge}>SQL</span>
        </div>
      </div>
    ),
    delay: 600,
  },
  {
    id: 5,
    content: (
      <div className={styles.snippetContent} data-company="bilfinger">
        <div className={styles.cardHeader}>
          <div className={styles.logoContainer}>
            <img src="/images/companies/png/bilfinger.png" alt="Bilfinger Westcon" />
          </div>
          <div className={styles.companyInfo}>
            <h3 className={styles.companyName}>Bilfinger</h3>
            <p className={styles.companyDescription}>Software Developer</p>
          </div>
        </div>
        <div className={styles.techStack}>
          <span className={styles.techBadge}>C#</span>
          <span className={styles.techBadge}>MySQL</span>
        </div>
      </div>
    ),
    delay: 800,
  },
];

export const taglinesData: TaglineData[] = [
  {
    id: 'add',
    title: 'Add',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    )
  },
  {
    id: 'send',
    title: 'Send',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    )
  },
  {
    id: 'exchange',
    title: 'Exchange',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 10l5-5m0 0l5 5m-5-5v14M17 14l-5 5m0 0l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    )
  }
];
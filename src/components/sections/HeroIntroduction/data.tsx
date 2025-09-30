import React from 'react';
import { SnippetData, TaglineData } from './types';
import styles from './HeroIntroduction.module.css';

export const snippetsData: SnippetData[] = [
  {
    id: 1,
    content: (
      <div className={styles.snippetContent} data-company="american-airlines">
        <div className={styles.trustedByLogo}>
          <img src="/images/companies/png/american_airlines.png" alt="American Airlines" />
        </div>
        <h3 className={styles.trustedByName}>American Airlines</h3>
      </div>
    ),
    delay: 0,
  },
  {
    id: 2,
    content: (
      <div className={styles.snippetContent} data-company="fred">
        <div className={styles.trustedByLogo}>
          <img src="/images/companies/png/FRED.png" alt="Federal Reserve" />
        </div>
        <h3 className={styles.trustedByName}>Federal Reserve</h3>
      </div>
    ),
    delay: 200,
  },
  {
    id: 3,
    content: (
      <div className={styles.snippetContent} data-company="taxact">
        <div className={styles.trustedByLogo}>
          <img src="/images/companies/png/taxact.svg" alt="TaxAct" />
        </div>
        <h3 className={styles.trustedByName}>TaxAct</h3>
      </div>
    ),
    delay: 400,
  },
  {
    id: 4,
    content: (
      <div className={styles.snippetContent} data-company="consumer-direct">
        <div className={styles.trustedByLogo}>
          <img src="/images/companies/png/consumer_direct.png" alt="Consumer Direct" />
        </div>
        <h3 className={styles.trustedByName}>Consumer Direct</h3>
      </div>
    ),
    delay: 600,
  },
  {
    id: 5,
    content: (
      <div className={styles.snippetContent} data-company="bilfinger">
        <div className={styles.trustedByLogo}>
          <img src="/images/companies/png/bilfinger.png" alt="Bilfinger" />
        </div>
        <h3 className={styles.trustedByName}>Bilfinger</h3>
      </div>
    ),
    delay: 800,
  },
];

export const taglinesData: TaglineData[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  },
  {
    id: 'backend',
    title: 'Backend',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <ellipse cx="12" cy="5" rx="9" ry="3" stroke="currentColor" strokeWidth="2"/>
        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" stroke="currentColor" strokeWidth="2"/>
        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" stroke="currentColor" strokeWidth="2"/>
      </svg>
    )
  },
  {
    id: 'cloud',
    title: 'Cloud',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    )
  }
];
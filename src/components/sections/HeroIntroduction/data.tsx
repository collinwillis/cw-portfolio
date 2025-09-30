import React from 'react';
import { SnippetData, TaglineData } from './types';
import styles from './HeroIntroduction.module.css';

export const snippetsData: SnippetData[] = [
  {
    id: 1,
    content: (
      <div className={styles.snippetContent} data-company="american-airlines">
        <div className={styles.logoContainer}>
          <img src="/images/companies/png/american_airlines.png" alt="American Airlines" />
        </div>
        <div className={styles.companyInfo}>
          <h3 className={styles.companyName}>American Airlines</h3>
          <p className={styles.companyDescription}>NextJS & SpringBoot Applications</p>
        </div>
      </div>
    ),
    delay: 0,
  },
  {
    id: 2,
    content: (
      <div className={styles.snippetContent} data-company="taxact">
        <div className={styles.logoContainer}>
          <img src="/images/companies/png/taxact.svg" alt="TaxAct" />
        </div>
        <div className={styles.companyInfo}>
          <h3 className={styles.companyName}>TaxAct</h3>
          <p className={styles.companyDescription}>Flutter & Firebase Mobile App</p>
        </div>
      </div>
    ),
    delay: 200,
  },
  {
    id: 3,
    content: (
      <div className={styles.snippetContent} data-company="consumer-direct">
        <div className={styles.logoContainer}>
          <img src="/images/companies/png/consumer_direct.png" alt="Consumer Direct" />
        </div>
        <div className={styles.companyInfo}>
          <h3 className={styles.companyName}>Consumer Direct</h3>
          <p className={styles.companyDescription}>Java SpringBoot Microservices</p>
        </div>
      </div>
    ),
    delay: 400,
  },
  {
    id: 4,
    content: (
      <div className={styles.snippetContent} data-company="fred">
        <div className={styles.logoContainer}>
          <img src="/images/companies/png/FRED.png" alt="FRED" />
        </div>
        <div className={styles.companyInfo}>
          <h3 className={styles.companyName}>FRED</h3>
          <p className={styles.companyDescription}>Federal Reserve Economic Data - St. Louis</p>
        </div>
      </div>
    ),
    delay: 600,
  },
  {
    id: 5,
    content: (
      <div className={styles.snippetContent} data-company="bilfinger">
        <div className={styles.logoContainer}>
          <img src="/images/companies/png/bilfinger.png" alt="Bilfinger Westcon" />
        </div>
        <div className={styles.companyInfo}>
          <h3 className={styles.companyName}>Bilfinger Westcon</h3>
          <p className={styles.companyDescription}>C# & MySQL Construction Software</p>
        </div>
      </div>
    ),
    delay: 800,
  },
];

export const taglinesData: TaglineData[] = [
  {
    id: 'web',
    title: 'Web',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 6h16v10H4V6z"/>
        <path d="M6 8h2v2H6zm3 0h9v1H9zm0 2h6v1H9z"/>
      </svg>
    )
  },
  {
    id: 'mobile',
    title: 'Mobile',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M17 2H7c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM7 4h10v12H7V4z"/>
      </svg>
    )
  },
  {
    id: 'desktop',
    title: 'Desktop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M21 2H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7l-2 3v1h8v-1l-2-3h7c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 12H3V4h18v10z"/>
      </svg>
    )
  }
];
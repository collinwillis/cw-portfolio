import React, { useState, useEffect } from 'react';
import { SnippetData, TaglineData } from './types';
import styles from './HeroIntroduction.module.css';
import { Palette, Code2, Send } from 'lucide-react';

const CurrentTime = () => {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      const displayMinutes = minutes.toString().padStart(2, '0');
      setTime(`${displayHours}:${displayMinutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  return <span className={styles.timeValue}>{time || '12:00 PM'}</span>;
};

export const snippetsData: SnippetData[] = [
  {
    id: 1,
    content: (
      <div className={styles.snippetContent} data-company="american-airlines">
        <div className={styles.cardHeader}>
          <div className={styles.brandBadge}>
            <img src="/images/companies/png/american_airlines.png" alt="American Airlines" />
            <span className={styles.brandName}>American Airlines</span>
          </div>
          <div className={styles.statusBadge} data-status="on-time">
            On Time
          </div>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.flightNumber}>AA 2847</div>
          <div className={styles.routeDisplay}>
            <div className={styles.cityCode}>DFW</div>
            <div className={styles.flightPath}>
              <div className={styles.flightLine}></div>
              <svg className={styles.planeIcon} width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#6b7280"/>
              </svg>
              <div className={styles.flightLine}></div>
            </div>
            <div className={styles.cityCode}>LAX</div>
          </div>
          <div className={styles.flightTime}>
            <span className={styles.timeLabel}>Departure</span>
            <CurrentTime />
          </div>
        </div>
      </div>
    ),
    delay: 0,
  },
  {
    id: 2,
    content: (
      <div className={styles.snippetContent} data-company="fred">
        <div className={styles.cardHeader}>
          <div className={styles.brandBadge}>
            <img src="/images/companies/png/FRED.png" alt="FRED" />
            <span className={styles.brandName}>Federal Reserve</span>
          </div>
          <div className={styles.liveIndicator}>
            <span className={styles.liveDot}></span>
            LIVE
          </div>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.dataTitle}>S&P 500 Index</div>
          <div className={styles.dataValue}>
            <span className={styles.mainValue}>4,783.45</span>
            <span className={styles.valueChange} data-trend="up">+2.4%</span>
          </div>
          <div className={styles.miniChart}>
            <svg viewBox="0 0 200 80" fill="none" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradientFred" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <path
                d="M 0 60 L 40 55 L 80 58 L 120 45 L 160 35 L 200 25 L 200 80 L 0 80 Z"
                fill="url(#chartGradientFred)"
              />
              <path
                d="M 0 60 L 40 55 L 80 58 L 120 45 L 160 35 L 200 25"
                stroke="#10b981"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    ),
    delay: 200,
  },
  {
    id: 3,
    content: (
      <div className={styles.snippetContent} data-company="taxact">
        <div className={styles.cardHeader}>
          <div className={styles.brandBadge}>
            <img src="/images/companies/png/taxact.svg" alt="TaxAct" />
            <span className={styles.brandName}>TaxAct</span>
          </div>
          <div className={styles.yearBadge}>2024</div>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.refundLabel}>FEDERAL REFUND</div>
          <div className={styles.refundAmountBox}>
            <span className={styles.currency}>$</span>
            <span className={styles.amount}>3,247</span>
          </div>
          <div className={styles.statusRow}>
            <div className={styles.statusCol}>
              <span className={styles.statusLabel}>Expected</span>
              <span className={styles.statusValue}>Mar 15</span>
            </div>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: '75%' }}></div>
          </div>
        </div>
      </div>
    ),
    delay: 400,
  },
  {
    id: 4,
    content: (
      <div className={styles.snippetContent} data-company="consumer-direct">
        <div className={styles.cardHeader}>
          <div className={styles.brandBadge}>
            <img src="/images/companies/png/consumer_direct.png" alt="Consumer Direct" />
            <span className={styles.brandName}>Consumer Direct</span>
          </div>
          <div className={styles.approvalBadge}>Pre-Approved</div>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.productType}>Home Mortgage</div>
          <div className={styles.loanAmount}>
            <span className={styles.loanValue}>$425,000</span>
          </div>
          <div className={styles.loanSummary}>
            <div className={styles.loanDetail}>
              <span className={styles.loanDetailValue}>6.25%</span>
              <span className={styles.loanDetailLabel}>Rate</span>
            </div>
            <div className={styles.loanDivider}></div>
            <div className={styles.loanDetail}>
              <span className={styles.loanDetailValue}>30 yr</span>
              <span className={styles.loanDetailLabel}>Term</span>
            </div>
            <div className={styles.loanDivider}></div>
            <div className={styles.loanDetail}>
              <span className={styles.loanDetailValue}>$2,616</span>
              <span className={styles.loanDetailLabel}>Monthly</span>
            </div>
          </div>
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
          <div className={styles.brandBadge}>
            <img src="/images/companies/png/bilfinger.png" alt="Bilfinger" />
            <span className={styles.brandName}>Bilfinger</span>
          </div>
          <div className={styles.activeBadge}>
            <span className={styles.activeDot}></span>
            Active
          </div>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.projectName}>Refinery Maintenance</div>
          <div className={styles.projectId}>PRJ-2024-187</div>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <span className={styles.metricValue}>87%</span>
              <span className={styles.metricLabel}>Complete</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricValue}>12d</span>
              <span className={styles.metricLabel}>Remaining</span>
            </div>
          </div>
        </div>
      </div>
    ),
    delay: 800,
  },
];

export const taglinesData: TaglineData[] = [
  {
    id: 'design',
    title: 'Design',
    icon: <Palette size={24} />
  },
  {
    id: 'build',
    title: 'Build',
    icon: <Code2 size={24} />
  },
  {
    id: 'ship',
    title: 'Ship',
    icon: <Send size={24} />
  }
];
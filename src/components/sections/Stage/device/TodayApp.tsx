'use client';

import { formatLockDate, useNow } from '@/src/lib/hooks';
import styles from './TodayApp.module.css';

/**
 * One small product, built three ways. The stage widens its frame from a
 * phone to a browser to a desktop window and this layout answers with real
 * CSS: `data-bp` follows the frame width, `data-surface` the kind of device.
 */

const TASKS = [
  { id: 't1', title: 'Review onboarding flow', tag: 'Design', time: '10:00', who: 0 },
  { id: 't2', title: 'Ship build 4.2 to TestFlight', tag: 'Release', time: '1:30', who: 1 },
  { id: 't3', title: 'Fix offline sync on Android', tag: 'Bug', time: '3:00', who: 2 },
  { id: 't4', title: 'Pair on the checkout API', tag: 'Backend', time: '4:30', who: 0 },
  { id: 't5', title: 'Write release notes', tag: 'Docs', time: '5:00', who: 1 },
];

const TAGS: Record<string, string> = {
  Design: '#ff8a3d',
  Release: '#2f7bf6',
  Bug: '#f0466a',
  Backend: '#1fb57a',
  Docs: '#9b6bff',
};

const PEOPLE = [
  'linear-gradient(135deg, #ffc49a, #ff6f91)',
  'linear-gradient(135deg, #9ad8ff, #2f7bf6)',
  'linear-gradient(135deg, #b4f1d2, #22b47a)',
];

const WEEK = [
  { day: 'M', value: 0.62 },
  { day: 'T', value: 0.84 },
  { day: 'W', value: 0.7, today: true },
  { day: 'T', value: 0 },
  { day: 'F', value: 0 },
  { day: 'S', value: 0 },
  { day: 'S', value: 0 },
];

const NAV = [
  { label: 'Today', count: 8, path: 'M8 3v3M16 3v3M4 9h16M5 5.5h14v14H5z' },
  { label: 'Upcoming', count: 12, path: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18' },
  { label: 'Inbox', count: 3, path: 'M4 13h4l1.5 3h5L16 13h4M4 13l2.5-7.5h11L20 13v6H4z' },
  { label: 'Reports', path: 'M5 19V9M12 19V5M19 19v-7' },
];

const PROJECTS = [
  { name: 'Mobile app', color: '#2f7bf6' },
  { name: 'Web dashboard', color: '#1fb57a' },
  { name: 'Desktop client', color: '#ff8a3d' },
  { name: 'Platform API', color: '#9b6bff' },
];

const CIRCUMFERENCE = 2 * Math.PI * 34;

export default function TodayApp() {
  const now = useNow(60_000);
  return (
    <div className={styles.app} data-today data-bp="sm" data-surface="phone">
      <aside className={styles.sidebar} data-flip>
        <div className={styles.brand}>
          <span className={styles.mark}>
            <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden>
              <path d="m6.5 12.5 3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          Today
        </div>
        <nav className={styles.nav}>
          {NAV.map((item, i) => (
            <span key={item.label} data-active={i === 0 ? '' : undefined}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <path d={item.path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item.label}
              {item.count ? <em>{item.count}</em> : null}
            </span>
          ))}
        </nav>
        <div className={styles.projects}>
          <p>Projects</p>
          {PROJECTS.map((project) => (
            <span key={project.name}>
              <i style={{ background: project.color }} />
              {project.name}
            </span>
          ))}
        </div>
      </aside>

      <header className={styles.header} data-flip>
        <div className={styles.heading}>
          <p className={styles.date}>{now ? formatLockDate(now) : '\u00a0'}</p>
          <h4 className={styles.title}>Today</h4>
        </div>
        <span className={styles.count}>5 tasks</span>
        <span className={styles.search}>
          <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden>
            <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m10.5 10.5 3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          Search
          <kbd>⌘K</kbd>
        </span>
        <span className={styles.avatar} style={{ background: PEOPLE[0] }} />
      </header>

      <section className={styles.progress} data-flip>
        <svg className={styles.ring} viewBox="0 0 84 84" aria-hidden>
          <circle cx="42" cy="42" r="34" stroke="rgb(255 255 255 / 0.2)" strokeWidth="9" fill="none" />
          <circle
            data-ring
            cx="42"
            cy="42"
            r="34"
            stroke="#fff"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${CIRCUMFERENCE * 0.625} ${CIRCUMFERENCE}`}
            transform="rotate(-90 42 42)"
          />
        </svg>
        <div className={styles.progressText}>
          <p>Done today</p>
          <strong>
            <span className={styles.countSwap}>
              <span data-count-before>5</span>
              <span data-count-after>6</span>
            </span>{' '}
            of 8
          </strong>
          <small>Last one due at 5:00</small>
        </div>
      </section>

      <section className={styles.chart} data-flip>
        <div className={styles.cardHead}>
          <h5>This week</h5>
          <span>21 done</span>
        </div>
        <div className={styles.bars}>
          {WEEK.map((d, i) => (
            <span key={i} data-today={d.today ? '' : undefined}>
              <i style={{ height: `${Math.max(d.value, 0.06) * 100}%` }} />
              <b>{d.day}</b>
            </span>
          ))}
        </div>
      </section>

      <section className={styles.list} data-flip>
        <div className={styles.cardHead}>
          <h5>Up next</h5>
          <span>See all</span>
        </div>
        <ul>
          {TASKS.map((task) => (
            <li key={task.id} data-task={task.id} data-selected={task.id === 't2' ? '' : undefined}>
              <span className={styles.check} data-check>
                <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden>
                  <path d="m3.5 8.4 2.8 2.8 6.2-6.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className={styles.taskText}>
                <b>
                  {task.title}
                  <span className={styles.strike} data-strike />
                </b>
                <small>
                  <i style={{ background: TAGS[task.tag] }} />
                  {task.tag}
                </small>
              </span>
              <span className={styles.tag} style={{ color: TAGS[task.tag] }}>
                {task.tag}
              </span>
              <span className={styles.who} style={{ background: PEOPLE[task.who] }} />
              <span className={styles.time}>{task.time}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.detail} data-flip>
        <p className={styles.crumb}>
          <i style={{ background: PROJECTS[0].color }} />
          Mobile app
        </p>
        <h5 className={styles.detailTitle}>Ship build 4.2 to TestFlight</h5>
        <dl className={styles.detailMeta}>
          <div>
            <dt>Due</dt>
            <dd>Today, 1:30 PM</dd>
          </div>
          <div>
            <dt>Owner</dt>
            <dd>
              <span className={styles.who} style={{ background: PEOPLE[1] }} />
              Release crew
            </dd>
          </div>
          <div>
            <dt>Label</dt>
            <dd>
              <span className={styles.chip} style={{ color: TAGS.Release }}>
                Release
              </span>
            </dd>
          </div>
        </dl>
        <p className={styles.detailBody}>
          Bump the version, run the release lane and send the build to internal testers before the 2:00 sync.
        </p>
        <ul className={styles.subtasks}>
          {[
            { label: 'Bump version to 4.2', done: true },
            { label: 'Update the changelog', done: true },
            { label: 'Run the release lane', done: false },
            { label: 'Tell the testers', done: false },
          ].map((item) => (
            <li key={item.label} data-done={item.done ? '' : undefined}>
              <span className={styles.box} />
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      <nav className={styles.tabbar}>
        {NAV.map((item, i) => (
          <span key={item.label} data-active={i === 0 ? '' : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
              <path d={item.path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {item.label}
          </span>
        ))}
      </nav>

      <div className={styles.scrim} data-scrim />
      <div className={styles.palette} data-palette>
        <div className={styles.paletteInput}>
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden>
            <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m10.5 10.5 3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className={styles.typed}>
            <span data-typed />
            <span className={styles.caret} />
          </span>
          <kbd>esc</kbd>
        </div>
        <ul className={styles.results}>
          <li data-active>
            <span className={styles.resultIcon} style={{ background: TAGS.Release }} />
            Ship build 4.2 to TestFlight
            <kbd>↵</kbd>
          </li>
          <li>
            <span className={styles.resultIcon} style={{ background: TAGS.Docs }} />
            Write release notes
          </li>
          <li>
            <span className={styles.resultIcon} data-neutral />
            Go to Releases
          </li>
        </ul>
      </div>
    </div>
  );
}

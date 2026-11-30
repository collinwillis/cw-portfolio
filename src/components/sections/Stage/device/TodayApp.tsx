'use client';

import { useRef, useState } from 'react';
import AppIcon from '@/src/components/ui/AppIcon';
import { stage } from '@/src/content/site';
import { formatClock, formatLockDate, useIsoLayoutEffect, useNow } from '@/src/lib/hooks';
import { PAST_WEEK, QUERY, RING, START_DONE, TOTAL, setDone } from './counts';
import styles from './TodayApp.module.css';

/**
 * A small demo app, made for this page. The stage widens its frame from a
 * phone to a browser to a desktop window and this layout answers with real
 * CSS: `data-bp` follows the frame width, `data-surface` the kind of device.
 * Its times and its week follow the visitor's own clock.
 */

/** Open tasks, with their start in minutes after the first one. */
const TASKS = [
  { id: 't1', title: 'Review onboarding flow', tag: 'Design', at: 0, who: 0 },
  { id: 't2', title: 'Ship build 4.2 to TestFlight', tag: 'Release', at: 60, who: 1 },
  { id: 't3', title: 'Fix offline sync on Android', tag: 'Bug', at: 120, who: 2 },
  { id: 't4', title: 'Pair on the checkout API', tag: 'Backend', at: 150, who: 0 },
  { id: 't5', title: 'Write release notes', tag: 'Docs', at: 210, who: 1 },
];

const TAGS: Record<string, string> = {
  Design: '#ff8a3d',
  Release: '#2f7bf6',
  Bug: '#f0466a',
  Backend: '#1fb57a',
  Docs: '#14a3b0',
};

const PEOPLE = [
  'linear-gradient(135deg, #ffc49a, #ff7a59)',
  'linear-gradient(135deg, #9ad8ff, #2f7bf6)',
  'linear-gradient(135deg, #b4f1d2, #22b47a)',
];

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const NAV = [
  { label: 'Today', badge: true, path: 'M8 3v3M16 3v3M4 9h16M5 5.5h14v14H5z' },
  { label: 'Upcoming', count: 12, path: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18' },
  { label: 'Inbox', count: 3, path: 'M4 13h4l1.5 3h5L16 13h4M4 13l2.5-7.5h11L20 13v6H4z' },
  { label: 'Reports', path: 'M5 19V9M12 19V5M19 19v-7' },
];

const PROJECTS = [
  { name: 'Mobile app', color: '#2f7bf6' },
  { name: 'Web dashboard', color: '#1fb57a' },
  { name: 'Desktop client', color: '#ff8a3d' },
  { name: 'Platform API', color: '#14a3b0' },
];

const OPEN = TOTAL - START_DONE;

/**
 * When the first task may start, in minutes after midnight: from 9:00, and
 * early enough that the last one starts by 23:30.
 */
const FIRST = { earliest: 9 * 60, latest: 23 * 60 + 30 - TASKS[TASKS.length - 1].at };

/** The next half hour on the visitor's clock, kept within those bounds. */
function firstMinute(now: Date) {
  const next = (Math.floor((now.getHours() * 60 + now.getMinutes()) / 30) + 1) * 30;
  return Math.min(Math.max(next, FIRST.earliest), FIRST.latest);
}

/**
 * The tasks start at the next half hour on the visitor's clock, so every one
 * falls on the day the app's header shows and 'Today' is always true. The
 * start comes from the first minute the page sees each day: a real app's
 * tasks don't move while someone watches, so only the date follows the clock.
 */
function useSchedule(now: Date | null) {
  const day = now ? now.toDateString() : '';
  const [held, setHeld] = useState({ day: '', first: 0 });
  // State adjusted while rendering (React's pattern for state that follows a value), so no frame shows the old start.
  if (now && held.day !== day) setHeld({ day, first: firstMinute(now) });
  const first = held.day === day ? held.first : now ? firstMinute(now) : 0;
  return (minutes: number, withPeriod = false) => {
    if (!now) return ' ';
    // Counted on the wall clock from midnight, so a daylight-saving change never shifts a time.
    const at = new Date(now);
    at.setHours(0, first + minutes, 0, 0);
    return formatClock(at, withPeriod);
  };
}

/** The query inside a result. The palette marks as much of it as has been typed (timeline.ts). */
function Match() {
  return (
    <span data-match>
      <b>{QUERY}</b>
      <span />
    </span>
  );
}

function Check({ size = 10 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden>
      <path
        d="m3.5 8.4 2.8 2.8 6.2-6.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TodayApp() {
  const ref = useRef<HTMLDivElement>(null);
  const now = useNow();
  const time = useSchedule(now);
  const todayIndex = now ? (now.getDay() + 6) % 7 : -1;
  const past = PAST_WEEK.slice(0, Math.max(todayIndex, 0)).reduce((sum, n) => sum + n, 0);

  // React draws the week; the count source fills in today's bar and the total, before the week first paints.
  useIsoLayoutEffect(() => {
    const app = ref.current;
    if (app) setDone(app, Number(app.dataset.done ?? START_DONE), false);
  }, [todayIndex]);

  return (
    <div ref={ref} className={styles.app} data-today data-bp="sm" data-surface="phone">
      <aside className={styles.sidebar} data-flip>
        <div className={styles.brand}>
          <AppIcon id="today" size={24} />
          {stage.app}
        </div>
        <nav className={styles.nav}>
          {NAV.map((item, i) => (
            <span key={item.label} data-active={i === 0 ? '' : undefined}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                <path
                  d={item.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {item.label}
              {item.badge ? <em data-badge>{OPEN}</em> : item.count ? <em>{item.count}</em> : null}
            </span>
          ))}
        </nav>
        <div className={styles.projects}>
          <p>Projects</p>
          {PROJECTS.map(project => (
            <span key={project.name}>
              <i style={{ background: project.color }} />
              {project.name}
            </span>
          ))}
        </div>
      </aside>

      <header className={styles.header} data-flip>
        {/* The date and the title ride with the heading when a switch moves it; the title also changes size */}
        <div className={styles.heading}>
          <p className={styles.date} data-flip-in>
            {now ? formatLockDate(now) : ' '}
          </p>
          <h4 className={styles.title} data-flip-in data-flip-scale>
            Today
          </h4>
        </div>
        {/* Only the number rolls when it changes (counts.ts), as in 'N of 8' */}
        <span className={styles.count}>
          <span className={styles.digit} data-left>
            {OPEN}
          </span>
          <span> left</span>
        </span>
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
          <circle cx="42" cy="42" r="34" stroke="rgb(255 255 255 / 0.22)" strokeWidth="9" fill="none" />
          <circle
            data-ring
            cx="42"
            cy="42"
            r="34"
            stroke="#fff"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${(RING * START_DONE) / TOTAL} ${RING}`}
            transform="rotate(-90 42 42)"
          />
        </svg>
        <div className={styles.progressText}>
          <p>Done today</p>
          <strong>
            <span className={styles.digit} data-done-count>
              {START_DONE}
            </span>
            {/* Its own element: GSAP measures a hidden number by moving it out and back before its next element, which loose text isn't */}
            <span> of {TOTAL}</span>
          </strong>
          {/* Where the card is narrow, the time breaks onto the next line with its 'at' */}
          <small>Last one due at&nbsp;{time(TASKS[TASKS.length - 1].at)}</small>
        </div>
      </section>

      <section className={styles.chart} data-flip>
        {/* The week waits for the visitor's day, like the date and times: no stand-in week shows first */}
        <div className={styles.cardHead}>
          <h5>This week</h5>
          <span data-week-sum data-past={now ? past : undefined} />
        </div>
        <div className={styles.bars}>
          {now
            ? DAYS.map((day, i) => {
                const isToday = i === todayIndex;
                const height = i < todayIndex ? PAST_WEEK[i] / TOTAL : isToday ? undefined : 0.06;
                return (
                  <span key={i} data-week-today={isToday ? '' : undefined}>
                    <i style={height === undefined ? undefined : { height: `${height * 100}%` }} />
                    <b>{day}</b>
                  </span>
                );
              })
            : null}
        </div>
      </section>

      <section className={styles.list} data-flip>
        <div className={styles.cardHead}>
          <h5>Up next</h5>
          <span>See all</span>
        </div>
        <ul>
          {TASKS.map(task => (
            <li key={task.id} data-task={task.id} data-selected={task.id === 't2' ? '' : undefined}>
              {task.id === 't1' ? (
                <span className={styles.rowAction} data-row-action>
                  <span data-row-action-icon>
                    <Check size={18} />
                  </span>
                </span>
              ) : null}
              <div className={styles.row} data-row-content>
                <span className={styles.check} data-check>
                  <Check />
                </span>
                <span className={styles.taskText}>
                  <b>
                    <span data-task-title>{task.title}</span>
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
                <span className={styles.time}>{time(task.at)}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.detail} data-flip>
        <p className={styles.crumb}>
          <i style={{ background: PROJECTS[0].color }} />
          Mobile app
        </p>
        <h5 className={styles.detailTitle} data-detail-title>
          Ship build 4.2 to TestFlight
        </h5>
        <dl className={styles.detailMeta}>
          <div>
            <dt>Due</dt>
            <dd>Today, {time(TASKS[1].at, true)}</dd>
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
          Bump the version, run the release lane and send the build to internal testers before the{' '}
          {time(TASKS[1].at + 30)} sync.
        </p>
        {/* Every step is done, so marking the task done (the palette) is the last thing left */}
        <ul className={styles.subtasks}>
          {[
            { label: 'Bump version to 4.2', done: true },
            { label: 'Update the changelog', done: true },
            { label: 'Run the release lane', done: true },
            { label: 'Tell the testers', done: true },
          ].map(item => (
            <li key={item.label} data-done={item.done ? '' : undefined}>
              <span className={styles.box}>{item.done ? <Check /> : null}</span>
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      <nav className={styles.tabbar} data-flip>
        {NAV.map((item, i) => (
          <span key={item.label} data-active={i === 0 ? '' : undefined}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
              <path
                d={item.path}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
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
        <ul className={styles.results} data-results>
          <li data-active data-result-main>
            <span className={styles.resultCheck}>
              <Check size={9} />
            </span>
            <span className={styles.resultText}>
              Mark “Ship build 4.2 to TestFlight” as <Match />
            </span>
            <kbd>↵</kbd>
          </li>
          <li>
            <span className={styles.resultIcon} />
            <span className={styles.resultText}>
              Show <Match /> tasks
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}

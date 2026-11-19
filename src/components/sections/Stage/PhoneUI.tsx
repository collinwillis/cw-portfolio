import AppIcon, { type IconId } from '@/src/components/ui/AppIcon';
import { HenriWidget } from './widgets/Widgets';
import styles from './PhoneUI.module.css';

/**
 * Everything that happens inside the phone, drawn at iPhone point size
 * (390 x 844) and scaled to fit by the stage. The stage timeline drives it
 * through data attributes.
 */

const HOME_ICONS: { id: IconId; label: string }[] = [
  { id: 'american', label: 'American' },
  { id: 'fred', label: 'FRED' },
  { id: 'taxact', label: 'TaxAct' },
  { id: 'consumer', label: 'Consumer' },
  { id: 'bilfinger', label: 'Bilfinger' },
  { id: 'yours', label: 'Yours' },
];

export default function PhoneUI() {
  return (
    <div className={styles.phone} aria-hidden>
      <HomeScreen />
      <span className={styles.tap} data-tap />
      <AppScreen />
      <Toasts />
      <StatusBar />
      <span className={styles.island} />
    </div>
  );
}

function StatusBar() {
  return (
    <div className={styles.status} data-status>
      <span className={styles.statusTime}>9:41</span>
      <span className={styles.statusIcons}>
        <svg viewBox="0 0 18 12" width="18" height="12">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" width="16" height="12">
          <path
            d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.4 1.4a4.4 4.4 0 0 0-6.2 0zM1.3 4.6a9.6 9.6 0 0 1 13.4 0l-1.4 1.4a7.6 7.6 0 0 0-10.6 0z"
            fill="currentColor"
          />
        </svg>
        <svg viewBox="0 0 27 12" width="27" height="12">
          <rect x="0.5" y="0.5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
          <path d="M25 4v4a2 2 0 0 0 0-4z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

function HomeScreen() {
  return (
    <div className={styles.home} data-home>
      <div className={styles.homeWidget}>
        <div className={styles.homeWidgetScale}>
          <HenriWidget />
        </div>
      </div>
      <ul className={styles.grid}>
        {HOME_ICONS.map((icon) => (
          <li key={icon.id} className={styles.gridItem} data-yours={icon.id === 'yours' ? '' : undefined}>
            <AppIcon id={icon.id} size={62} />
            <span>{icon.label}</span>
          </li>
        ))}
      </ul>
      <span className={styles.search}>
        <svg viewBox="0 0 16 16" width="12" height="12">
          <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m10.5 10.5 3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Search
      </span>
      <div className={styles.dock}>
        <DockIcon color="#34c759" path="M6.6 3.5c.4-.4 1-.4 1.4 0l1.9 2.3c.3.4.3 1-.1 1.4L8.6 8.4a10 10 0 0 0 4.9 4.9l1.2-1.2c.4-.4 1-.4 1.4-.1l2.3 1.9c.4.4.4 1 0 1.4l-1.3 1.4c-.8.8-2 1-3 .6A16 16 0 0 1 5.4 8.3c-.4-1-.2-2.2.6-3z" />
        <DockIcon color="#30a8ff" path="M3.5 6.5A2.5 2.5 0 0 1 6 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 16 16h-5.5L7 19v-3H6a2.5 2.5 0 0 1-2.5-2.5z" />
        <DockIcon color="#5b67f5" path="M3 6.2A2.2 2.2 0 0 1 5.2 4h11.6A2.2 2.2 0 0 1 19 6.2v9.6a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 15.8zm1.8.3 6.2 4.6 6.2-4.6" />
        <DockIcon color="#8e93a8" path="M7.5 6 9 4h4l1.5 2H17a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM11 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4" />
      </div>
    </div>
  );
}

function DockIcon({ color, path }: { color: string; path: string }) {
  return (
    <span className={styles.dockIcon} style={{ background: color }}>
      <svg viewBox="0 0 22 22" width="30" height="30">
        <path d={path} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------
   The example app: a wireframe, then the real build on top of it
   ------------------------------------------------------------------ */

function AppScreen() {
  return (
    <div className={styles.app} data-app>
      <div className={styles.appInner} data-app-inner>
        <Wireframe />
        <BuiltUI />
      </div>
    </div>
  );
}

function Wireframe() {
  return (
    <div className={styles.wire} data-wire>
      <div className={styles.layoutGrid} data-redlines>
        <span />
        <span />
        <span />
        <span />
      </div>
      <span className={styles.wBar} style={{ top: 66, left: 20, width: 150, height: 12 }} />
      <span className={styles.wBar} style={{ top: 88, left: 20, width: 118, height: 30 }} />
      <span className={styles.wCircle} style={{ top: 82, left: 334, width: 36, height: 36 }} />
      <span className={styles.wBox} style={{ top: 140, left: 16, width: 358, height: 168, borderRadius: 26 }}>
        <span className={styles.wCircle} style={{ top: 38, left: 22, width: 92, height: 92 }} />
        <span className={styles.wBar} style={{ top: 48, left: 138, width: 90, height: 10 }} />
        <span className={styles.wBar} style={{ top: 68, left: 138, width: 140, height: 22 }} />
        <span className={styles.wBar} style={{ top: 112, left: 138, width: 180, height: 28 }} />
      </span>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={styles.wCircle} style={{ top: 328, left: 33 + i * 84, width: 56, height: 56 }} />
      ))}
      <span className={styles.wBar} style={{ top: 436, left: 20, width: 92, height: 18 }} />
      <span className={styles.wBox} style={{ top: 470, left: 16, width: 358, height: 192, borderRadius: 20 }}>
        {[0, 1, 2].map((i) => (
          <span key={i}>
            <span className={styles.wBox} style={{ top: 12 + i * 64, left: 14, width: 40, height: 40, borderRadius: 11 }} />
            <span className={styles.wBar} style={{ top: 18 + i * 64, left: 66, width: 150, height: 10 }} />
            <span className={styles.wBar} style={{ top: 36 + i * 64, left: 66, width: 96, height: 8 }} />
          </span>
        ))}
      </span>
      <span className={styles.wBox} style={{ top: 760, left: 0, width: 390, height: 84, borderRadius: 0 }} />

      {/* Redlines: the spacing a designer would hand off */}
      <div data-redlines>
        <Redline top={224} left={0} width={16} label="16" />
        <Redline top={224} left={374} width={16} label="16" />
        <Redline top={308} left={196} height={20} vertical label="20" />
        <Redline top={454} left={60} height={16} vertical label="16" />
        <span className={styles.spec} style={{ top: 96, left: 150 }}>
          Large title, 34
        </span>
      </div>
    </div>
  );
}

function Redline({
  top,
  left,
  width,
  height,
  vertical,
  label,
}: {
  top: number;
  left: number;
  width?: number;
  height?: number;
  vertical?: boolean;
  label: string;
}) {
  return (
    <span
      className={styles.redline}
      data-vertical={vertical ? '' : undefined}
      style={{ top, left, width: vertical ? 1 : width, height: vertical ? height : 1 }}
    >
      <b>{label}</b>
    </span>
  );
}

function BuiltUI() {
  return (
    <div className={styles.ui} data-ui>
      <header className={styles.uiHeader} data-block>
        <p className={styles.uiDate}>Wednesday, November 19</p>
        <h3 className={styles.uiTitle}>Today</h3>
        <span className={styles.avatar} />
      </header>

      <section className={styles.hero} data-block>
        <svg className={styles.heroRing} viewBox="0 0 92 92">
          <circle cx="46" cy="46" r="38" stroke="rgb(255 255 255 / 0.18)" strokeWidth="10" fill="none" />
          <circle
            cx="46"
            cy="46"
            r="38"
            stroke="#fff"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="171.9 238.8"
            transform="rotate(-90 46 46)"
          />
          <text x="46" y="52" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff" fontFamily="var(--font-ui)">
            72%
          </text>
        </svg>
        <div className={styles.heroText}>
          <p>Weekly goal</p>
          <strong>5 of 7 days</strong>
          <span className={styles.bars}>
            {[1, 1, 1, 1, 1, 0, 0].map((on, i) => (
              <i key={i} data-on={on ? '' : undefined} style={{ height: 10 + ((i * 7) % 18) }} />
            ))}
          </span>
        </div>
      </section>

      <ul className={styles.actions} data-block>
        {['Plan', 'Log', 'Share', 'More'].map((label, i) => (
          <li key={label}>
            <span className={styles.actionIcon}>
              <ActionGlyph index={i} />
            </span>
            {label}
          </li>
        ))}
      </ul>

      <div className={styles.sectionHead} data-block>
        <h4>Up next</h4>
        <span>See all</span>
      </div>

      <ul className={styles.list} data-block>
        {[
          { title: 'Morning run', sub: '5 km easy pace', time: '7:00', color: '#ff8a3d' },
          { title: 'Team standup', sub: 'Mobile guild', time: '9:30', color: '#2b3af2' },
          { title: 'Ship build 412', sub: 'TestFlight, internal', time: '2:00', color: '#1fb57a' },
        ].map((row) => (
          <li key={row.title}>
            <span className={styles.rowIcon} style={{ background: row.color }} />
            <span className={styles.rowText}>
              <b>{row.title}</b>
              {row.sub}
            </span>
            <span className={styles.rowTime}>{row.time}</span>
          </li>
        ))}
      </ul>

      <nav className={styles.tabs} data-block>
        {['Today', 'Plans', 'Inbox', 'You'].map((label, i) => (
          <span key={label} data-active={i === 0 ? '' : undefined}>
            <TabGlyph index={i} />
            {label}
          </span>
        ))}
      </nav>
    </div>
  );
}

function ActionGlyph({ index }: { index: number }) {
  const paths = [
    'M5 4.5h14v15H5zM5 9h14M9 2.5v4M15 2.5v4',
    'M12 5v14M5 12h14',
    'M8 12.5 16 7M8 11.5l8 5.5M6 12a2 2 0 1 0 0 .1M18 6a2 2 0 1 0 0 .1M18 18a2 2 0 1 0 0 .1',
    'M6 12h.01M12 12h.01M18 12h.01',
  ];
  return (
    <svg viewBox="0 0 24 24" width="24" height="24">
      <path d={paths[index]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TabGlyph({ index }: { index: number }) {
  const paths = [
    'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z',
    'M5 5h14v15H5zM9 3v4M15 3v4M5 10h14',
    'M4 6h16v12H4zM4 7l8 6 8-6',
    'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5',
  ];
  return (
    <svg viewBox="0 0 24 24" width="25" height="25">
      <path d={paths[index]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Toasts() {
  return (
    <div className={styles.toasts}>
      <div className={styles.toast} data-toast>
        <span className={styles.toastIcon} style={{ background: 'linear-gradient(160deg, #3d8bff, #1f5ae0)' }}>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path d="m6.5 12.5 3.5 3.5 7.5-8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className={styles.toastText}>
          <b>Ready for Sale</b>
          Version 3.2 of your app is live on the App Store.
        </span>
        <span className={styles.toastTime}>now</span>
      </div>
      <div className={styles.toast} data-toast>
        <span className={styles.toastIcon} style={{ background: 'linear-gradient(160deg, #2fd38a, #12a466)' }}>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path d="M5 17.5c4-.5 6.5-3 8-6.5l1.5-4 4-1.5-1.5 4-4 1.5M9 15l-2.5 2.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className={styles.toastText}>
          <b>Rollout complete</b>
          Version 3.2 reached 100% of Android users.
        </span>
        <span className={styles.toastTime}>now</span>
      </div>
    </div>
  );
}

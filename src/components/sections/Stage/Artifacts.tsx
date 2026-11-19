import styles from './Artifacts.module.css';

/**
 * The thing each step leaves behind, shown beside the phone on wide screens:
 * a token sheet for Design, the component for Build, the release for Ship.
 */
export default function Artifacts() {
  return (
    <div className={styles.artifacts} aria-hidden>
      <TokensCard />
      <CodeCard />
      <ReleaseCard />
    </div>
  );
}

function TokensCard() {
  const swatches = [
    { name: 'Primary', value: '#2B3AF2' },
    { name: 'Ink', value: '#11132E' },
    { name: 'Surface', value: '#F4F5FA' },
    { name: 'Success', value: '#1FB57A' },
  ];
  const type = [
    { name: 'Large title', size: 34 },
    { name: 'Title', size: 20 },
    { name: 'Body', size: 17 },
    { name: 'Caption', size: 12 },
  ];
  return (
    <section className={styles.card} data-artifact="design">
      <h4 className={styles.cardTitle}>Design tokens</h4>
      <ul className={styles.swatches}>
        {swatches.map((s) => (
          <li key={s.name}>
            <span className={styles.swatch} style={{ background: s.value }} />
            <b>{s.name}</b>
            {s.value}
          </li>
        ))}
      </ul>
      <ul className={styles.typeScale}>
        {type.map((t) => (
          <li key={t.name}>
            <span style={{ fontSize: Math.min(t.size, 28) }}>Aa</span>
            {t.name}
            <em>{t.size}</em>
          </li>
        ))}
      </ul>
      <div className={styles.spacing}>
        {[4, 8, 12, 16, 24, 32].map((n) => (
          <span key={n} style={{ width: n * 1.6 }}>
            <i>{n}</i>
          </span>
        ))}
      </div>
    </section>
  );
}

type Token = [cls: 'k' | 'f' | 'c' | 'a' | 's' | 'p' | 't', text: string];

const CODE: Token[][] = [
  [['k', 'export function '], ['f', 'GoalCard'], ['p', '({ done, total }: '], ['t', 'Props'], ['p', ') {']],
  [['k', '  const '], ['t', 'progress'], ['p', ' = '], ['f', 'useSpring'], ['p', '(done / total);']],
  [],
  [['k', '  return '], ['p', '(']],
  [['p', '    <'], ['c', 'Card'], ['a', ' onPress'], ['p', '={openGoals}'], ['a', ' haptic'], ['p', '='], ['s', '"light"'], ['p', '>']],
  [['p', '      <'], ['c', 'Ring'], ['a', ' value'], ['p', '={progress}'], ['a', ' size'], ['p', '={92} />']],
  [['p', '      <'], ['c', 'Text'], ['a', ' variant'], ['p', '='], ['s', '"caption"'], ['p', '>Weekly goal</'], ['c', 'Text'], ['p', '>']],
  [['p', '      <'], ['c', 'Text'], ['a', ' variant'], ['p', '='], ['s', '"title"'], ['p', '>']],
  [['p', '        {done} of {total} days']],
  [['p', '      </'], ['c', 'Text'], ['p', '>']],
  [['p', '    </'], ['c', 'Card'], ['p', '>']],
  [['p', '  );']],
  [['p', '}']],
];

function CodeCard() {
  return (
    <section className={`${styles.card} ${styles.code}`} data-artifact="build">
      <header className={styles.codeHeader}>
        <span className={styles.dots}>
          <i />
          <i />
          <i />
        </span>
        GoalCard.tsx
      </header>
      <pre>
        <code>
          {CODE.map((line, i) => (
            <span key={i} className={styles.line} data-line>
              <span className={styles.ln}>{i + 1}</span>
              {line.length ? (
                line.map(([cls, text], j) => (
                  <span key={j} className={styles[cls]}>
                    {text}
                  </span>
                ))
              ) : (
                <span> </span>
              )}
            </span>
          ))}
        </code>
      </pre>
    </section>
  );
}

function ReleaseCard() {
  const checks = ['Unit and UI tests', 'TestFlight and internal testing', 'App Review', 'Staged rollout to 100%'];
  return (
    <section className={styles.card} data-artifact="ship">
      <div className={styles.releaseHead}>
        <div>
          <h4 className={styles.cardTitle}>Release 3.2</h4>
          <p className={styles.platforms}>iOS and Android</p>
        </div>
        <span className={styles.live} data-live>
          Live
        </span>
      </div>
      <ul className={styles.checks}>
        {checks.map((c) => (
          <li key={c}>
            <span className={styles.check} data-check>
              <svg viewBox="0 0 16 16" width="12" height="12">
                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {c}
          </li>
        ))}
      </ul>
    </section>
  );
}

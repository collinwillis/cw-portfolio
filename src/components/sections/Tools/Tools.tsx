'use client';

import Matter from 'matter-js';
import { useEffect, useRef, type ComponentType, type CSSProperties } from 'react';
import {
  SiAdobe,
  SiAngular,
  SiBun,
  SiCss3,
  SiDart,
  SiDocker,
  SiDotnet,
  SiExpress,
  SiFigma,
  SiFirebase,
  SiFlutter,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiOpenjdk,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedux,
  SiSharp,
  SiSpring,
  SiSupabase,
  SiSvelte,
  SiTailwindcss,
  SiTypescript,
  SiYarn,
} from 'react-icons/si';
import { TbBrandReactNative } from 'react-icons/tb';
import { prefersReducedMotion } from '@/src/lib/hooks';
import { tools } from '@/src/content/site';
import styles from './Tools.module.css';

interface Tool {
  name: string;
  Icon: ComponentType<{ className?: string }>;
  /** Brand color, shown only on hover */
  color: string;
}

// Dropped in order, so the ones listed last land on top of the pile.
const TOOLS: Tool[] = [
  { name: 'npm', Icon: SiNpm, color: '#cb3837' },
  { name: 'Yarn', Icon: SiYarn, color: '#2c8ebb' },
  { name: 'Bun', Icon: SiBun, color: '#14151a' },
  { name: 'HTML', Icon: SiHtml5, color: '#e34f26' },
  { name: 'CSS', Icon: SiCss3, color: '#1572b6' },
  { name: 'Adobe Creative Cloud', Icon: SiAdobe, color: '#fa0f00' },
  { name: 'MySQL', Icon: SiMysql, color: '#4479a1' },
  { name: 'Express', Icon: SiExpress, color: '#14151a' },
  { name: 'Spring Boot', Icon: SiSpring, color: '#6db33f' },
  { name: 'Java', Icon: SiOpenjdk, color: '#e76f00' },
  { name: 'Python', Icon: SiPython, color: '#3776ab' },
  { name: 'Angular', Icon: SiAngular, color: '#dd0031' },
  { name: 'Svelte', Icon: SiSvelte, color: '#ff3e00' },
  { name: 'MongoDB', Icon: SiMongodb, color: '#47a248' },
  { name: 'Supabase', Icon: SiSupabase, color: '#3ecf8e' },
  { name: 'Docker', Icon: SiDocker, color: '#2496ed' },
  { name: 'Git', Icon: SiGit, color: '#f05032' },
  { name: 'Tailwind CSS', Icon: SiTailwindcss, color: '#06b6d4' },
  { name: 'Redux', Icon: SiRedux, color: '#764abc' },
  { name: 'PostgreSQL', Icon: SiPostgresql, color: '#336791' },
  { name: 'Firebase', Icon: SiFirebase, color: '#f5a623' },
  { name: '.NET', Icon: SiDotnet, color: '#512bd4' },
  { name: 'C#', Icon: SiSharp, color: '#68217a' },
  { name: 'Node.js', Icon: SiNodedotjs, color: '#339933' },
  { name: 'Figma', Icon: SiFigma, color: '#f24e1e' },
  { name: 'JavaScript', Icon: SiJavascript, color: '#d6b800' },
  { name: 'Next.js', Icon: SiNextdotjs, color: '#14151a' },
  { name: 'Dart', Icon: SiDart, color: '#0175c2' },
  { name: 'React', Icon: SiReact, color: '#149eca' },
  { name: 'Flutter', Icon: SiFlutter, color: '#02569b' },
  { name: 'TypeScript', Icon: SiTypescript, color: '#3178c6' },
  { name: 'React Native', Icon: TbBrandReactNative, color: '#2f7bf6' },
];

/** Sized by width, then capped by height so short screens keep the pile low. */
function tileSize(width: number, height: number) {
  const byWidth = width < 520 ? 52 : width < 900 ? 62 : 74;
  return Math.min(byWidth, Math.round(height / 11.5));
}

export default function Tools() {
  const pitRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const pit = pitRef.current;
    if (!pit) return;
    if (prefersReducedMotion()) {
      pit.dataset.static = '';
      return;
    }

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let engine: Matter.Engine | null = null;
    let runner: Matter.Runner | null = null;
    let frame = 0;
    let started = false;
    let walls: Matter.Body[] = [];
    let entries: { body: Matter.Body; tile: HTMLLIElement }[] = [];
    let size = 0;
    const cleanups: (() => void)[] = [];

    const render = () => {
      for (const { body, tile } of entries) {
        const { position, angle } = body;
        tile.style.transform = `translate3d(${position.x - size / 2}px, ${position.y - size / 2}px, 0) rotate(${angle}rad)`;
      }
      frame = requestAnimationFrame(render);
    };

    const placeWalls = (width: number, height: number) => {
      const t = 200;
      // The contact sheet overlaps the bottom of this section, so the floor sits above it.
      const floor = height - (width < 760 ? 36 : 48);
      Matter.Body.setPosition(walls[0], { x: width / 2, y: floor + t / 2 });
      Matter.Body.setPosition(walls[1], { x: -t / 2, y: height / 2 - height });
      Matter.Body.setPosition(walls[2], { x: width + t / 2, y: height / 2 - height });
    };

    const start = () => {
      const { width, height } = pit.getBoundingClientRect();
      size = tileSize(width, window.innerHeight);
      pit.style.setProperty('--tile', `${size}px`);

      engine = Matter.Engine.create({ gravity: { x: 0, y: 1.4 }, enableSleeping: true });
      const t = 200;
      walls = [
        Matter.Bodies.rectangle(0, 0, width * 3, t, { isStatic: true, friction: 0.9 }),
        Matter.Bodies.rectangle(0, 0, t, height * 4, { isStatic: true }),
        Matter.Bodies.rectangle(0, 0, t, height * 4, { isStatic: true }),
      ];
      placeWalls(width, height);

      // Small screens get the 22 most relevant tools; the rest sit this one out.
      const skip = width < 520 ? TOOLS.length - 22 : 0;
      tileRefs.current.forEach((tile, i) => {
        if (tile) tile.hidden = i < skip;
      });

      entries = tileRefs.current.slice(skip).flatMap((tile, i) => {
        if (!tile) return [];
        const body = Matter.Bodies.rectangle(
          size / 2 + Math.random() * (width - size),
          -size - i * size * 0.7,
          size,
          size,
          {
            chamfer: { radius: size * 0.22 },
            angle: (Math.random() - 0.5) * 1.2,
            restitution: 0.22,
            friction: 0.55,
            frictionAir: 0.014,
            sleepThreshold: 50,
          }
        );
        return [{ body, tile }];
      });

      Matter.Composite.add(engine.world, [...walls, ...entries.map((e) => e.body)]);

      if (!coarse) {
        const mouse = Matter.Mouse.create(pit);
        const withWheel = mouse as Matter.Mouse & { mousewheel?: EventListener };
        if (withWheel.mousewheel) {
          pit.removeEventListener('wheel', withWheel.mousewheel);
          pit.removeEventListener('mousewheel', withWheel.mousewheel);
          pit.removeEventListener('DOMMouseScroll', withWheel.mousewheel);
        }
        const drag = Matter.MouseConstraint.create(engine, {
          mouse,
          constraint: { stiffness: 0.2, damping: 0.1, render: { visible: false } },
        });
        Matter.Composite.add(engine.world, drag);
        const onDown = () => pit.setAttribute('data-dragging', '');
        const onUp = () => pit.removeAttribute('data-dragging');
        pit.addEventListener('mousedown', onDown);
        window.addEventListener('mouseup', onUp);
        cleanups.push(() => {
          pit.removeEventListener('mousedown', onDown);
          window.removeEventListener('mouseup', onUp);
        });
      } else {
        // On touch screens a tap flicks the tile instead of hijacking the scroll.
        entries.forEach(({ body, tile }) => {
          const onTap = () => {
            Matter.Sleeping.set(body, false);
            Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 12, y: -14 - Math.random() * 6 });
            Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.35);
          };
          tile.addEventListener('pointerdown', onTap);
          cleanups.push(() => tile.removeEventListener('pointerdown', onTap));
        });
      }

      runner = Matter.Runner.create();
      Matter.Runner.run(runner, engine);
      pit.dataset.running = '';
      frame = requestAnimationFrame(render);
    };

    const pause = () => {
      if (runner) runner.enabled = false;
      cancelAnimationFrame(frame);
    };

    const resume = () => {
      if (!runner) return;
      runner.enabled = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    };

    // Drop only once the sheet has settled into view, not while it slides up.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!started) {
          if (entry.intersectionRatio >= 0.75) {
            started = true;
            start();
          }
        } else if (entry.isIntersecting) {
          resume();
        } else {
          pause();
        }
      },
      { threshold: [0, 0.75] }
    );
    observer.observe(pit);

    const resizeObserver = new ResizeObserver(() => {
      if (!started || walls.length === 0) return;
      const { width, height } = pit.getBoundingClientRect();
      placeWalls(width, height);
      entries.forEach(({ body }) => Matter.Sleeping.set(body, false));
    });
    resizeObserver.observe(pit);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      cleanups.forEach((fn) => fn());
      if (runner) Matter.Runner.stop(runner);
      if (engine) {
        Matter.World.clear(engine.world, false);
        Matter.Engine.clear(engine);
      }
    };
  }, []);

  return (
    <section id="tools" className={styles.tools} aria-labelledby="tools-title">
      <div className={styles.head}>
        <h2 id="tools-title" className={`display ${styles.title}`}>
          {tools.title}
        </h2>
        <dl className={styles.groups}>
          {tools.groups.map((group) => (
            <div key={group.label} className={styles.group}>
              <dt>{group.label}</dt>
              <dd>{group.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div ref={pitRef} className={styles.pit} aria-hidden>
        <ul className={styles.tiles}>
          {TOOLS.map((tool, i) => (
            <li
              key={tool.name}
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              className={styles.tile}
              style={{ '--brand': tool.color } as CSSProperties}
              title={tool.name}
            >
              <tool.Icon className={styles.glyph} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Matter from 'matter-js';
import useMeasure from 'react-use-measure';
import {
  SiJavascript,
  SiTypescript,
  SiDart,
  SiOpenjdk,
  SiSharp,
  SiNodedotjs,
  SiPython,
  SiReact,
  SiNextdotjs,
  SiAngular,
  SiSvelte,
  SiFlutter,
  SiRedux,
  SiSpring,
  SiExpress,
  SiDotnet,
  SiHtml5,
  SiCss3,
  SiTailwindcss,
  SiGit,
  SiDocker,
  SiNpm,
  SiYarn,
  SiBun,
  SiFigma,
  SiAdobe,
  SiFirebase,
  SiPostgresql,
  SiMysql,
  SiMongodb,
  SiSupabase,
} from 'react-icons/si';
import { TbBrandReactNative } from 'react-icons/tb';
import styles from './TechStack.module.css';

interface Technology {
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

interface TechBall {
  id: string;
  body: Matter.Body;
  tech: Technology;
}

export default function TechStack() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const ballsRef = useRef<TechBall[]>([]);
  const [ref, bounds] = useMeasure();
  const [isInView, setIsInView] = useState(false);
  const [ballPositions, setBallPositions] = useState<{ [key: string]: { x: number; y: number; angle: number } }>({});
  const [isMobile, setIsMobile] = useState(false);

  const ballRadius = isMobile ? 35 : 47.5;
  const ballDiameter = ballRadius * 2;

  const technologies = useMemo<Technology[]>(
    () => [
      { name: 'JavaScript', icon: SiJavascript, color: '#F7DF1E' },
      { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
      { name: 'Dart', icon: SiDart, color: '#1E88E5' },
      { name: 'Java', icon: SiOpenjdk, color: '#ED8B00' },
      { name: 'C#', icon: SiSharp, color: '#512BD4' },
      { name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
      { name: 'Python', icon: SiPython, color: '#3776AB' },
      { name: 'ReactJS', icon: SiReact, color: '#61DAFB' },
      { name: 'React Native', icon: TbBrandReactNative, color: '#61DAFB' },
      { name: 'NextJS', icon: SiNextdotjs, color: '#000000' },
      { name: 'AngularJS', icon: SiAngular, color: '#DD0031' },
      { name: 'Svelte', icon: SiSvelte, color: '#FF3E00' },
      { name: 'Flutter', icon: SiFlutter, color: '#42A5F5' },
      { name: 'Redux', icon: SiRedux, color: '#764ABC' },
      { name: 'Spring Boot', icon: SiSpring, color: '#6DB33F' },
      { name: 'Express', icon: SiExpress, color: '#000000' },
      { name: '.NET', icon: SiDotnet, color: '#512BD4' },
      { name: 'HTML', icon: SiHtml5, color: '#E34F26' },
      { name: 'CSS', icon: SiCss3, color: '#1572B6' },
      { name: 'Tailwind CSS', icon: SiTailwindcss, color: '#06B6D4' },
      { name: 'Git', icon: SiGit, color: '#F05032' },
      { name: 'Docker', icon: SiDocker, color: '#2496ED' },
      { name: 'npm', icon: SiNpm, color: '#CB3837' },
      { name: 'Yarn', icon: SiYarn, color: '#2C8EBB' },
      { name: 'Bun', icon: SiBun, color: '#000000' },
      { name: 'Figma', icon: SiFigma, color: '#F24E1E' },
      { name: 'Adobe Suite', icon: SiAdobe, color: '#FF0000' },
      { name: 'Firebase', icon: SiFirebase, color: '#FFCA28' },
      { name: 'PostgresSQL', icon: SiPostgresql, color: '#336791' },
      { name: 'SQL', icon: SiMysql, color: '#4479A1' },
      { name: 'MongoDB', icon: SiMongodb, color: '#47A248' },
      { name: 'Supabase', icon: SiSupabase, color: '#3ECF8E' },
    ],
    []
  );

  const updateBallPositions = () => {
    if (!engineRef.current) return;

    const newPositions: { [key: string]: { x: number; y: number; angle: number } } = {};
    ballsRef.current.forEach((ball) => {
      newPositions[ball.id] = {
        x: ball.body.position.x,
        y: ball.body.position.y,
        angle: ball.body.angle,
      };
    });
    setBallPositions(newPositions);
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isInView) {
            setIsInView(true);
          }
        });
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [isInView]);

  useEffect(() => {
    if (!bounds.width || !bounds.height || !isInView) return;

    const width = bounds.width;
    const height = bounds.height;

    const engine = Matter.Engine.create();
    engine.world.gravity.y = 2.5;
    engine.enableSleeping = true;
    engine.timing.timeScale = 1;
    engine.positionIterations = 6;
    engine.velocityIterations = 4;

    const render = Matter.Render.create({
      canvas: canvasRef.current!,
      engine: engine,
      options: {
        width: width,
        height: height,
        wireframes: false,
        background: 'transparent',
        showAngleIndicator: false,
        showVelocity: false,
        showDebug: false,
      },
    });

    const walls = [
      Matter.Bodies.rectangle(width / 2, height - 10, width, 20, {
        isStatic: true,
        friction: 0.9,
        restitution: 0.1,
        render: { fillStyle: 'transparent' },
      }),
      Matter.Bodies.rectangle(10, height / 2, 20, height, {
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        render: { fillStyle: 'transparent' },
      }),
      Matter.Bodies.rectangle(width - 10, height / 2, 20, height, {
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        render: { fillStyle: 'transparent' },
      }),
    ];

    const balls: TechBall[] = technologies.map((tech, index) => {
      const x = Math.random() * (width - ballRadius * 2 - 40) + ballRadius + 20;
      const y = -ballRadius - index * 100;

      const body = Matter.Bodies.circle(x, y, ballRadius, {
        restitution: 0.3,
        friction: 0.8,
        frictionAir: 0.02,
        density: 0.001,
        slop: 0.05,
        sleepThreshold: 60,
        render: { fillStyle: 'transparent' },
      });

      return {
        id: `ball-${index}`,
        body,
        tech,
      };
    });

    ballsRef.current = balls;

    const mouse = Matter.Mouse.create(canvasRef.current!);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.8,
        render: { visible: false },
      },
    });

    if (mouseConstraint.mouse.element) {
      const mouseCast = mouseConstraint.mouse as any;
      if (mouseCast.mousewheel) {
        mouseConstraint.mouse.element.removeEventListener('wheel', mouseCast.mousewheel);
        mouseConstraint.mouse.element.removeEventListener('DOMMouseScroll', mouseCast.mousewheel);
      }
    }

    Matter.Composite.add(engine.world, [...walls, ...balls.map((ball) => ball.body), mouseConstraint]);

    Matter.Render.run(render);
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    const updateLoop = () => {
      updateBallPositions();
      requestAnimationFrame(updateLoop);
    };
    updateLoop();

    engineRef.current = engine;
    runnerRef.current = runner;

    return () => {
      if (render) {
        Matter.Render.stop(render);
      }
      if (runner && engine) {
        Matter.Runner.stop(runner);
      }
      if (engine) {
        Matter.Engine.clear(engine);
      }
    };
  }, [bounds.width, bounds.height, isInView, technologies, ballRadius]);

  return (
    <section ref={containerRef} className={styles.techStack}>
      <div ref={ref} className={styles.canvasContainer}>
        <canvas ref={canvasRef} className={styles.canvas} />

        <div className={styles.iconsContainer}>
          {ballsRef.current.map((ball) => {
            const position = ballPositions[ball.id];
            if (!position) return null;

            const IconComponent = ball.tech.icon;
            return (
              <div
                key={ball.id}
                className={styles.ball}
                style={{
                  left: position.x - ballRadius,
                  top: position.y - ballRadius,
                  transform: `rotate(${position.angle}rad)`,
                  width: ballDiameter,
                  height: ballDiameter,
                }}
              >
                <div
                  className={styles.ballInner}
                  style={{
                    width: ballDiameter,
                    height: ballDiameter,
                    backgroundColor: ball.tech.color,
                  }}
                >
                  <IconComponent
                    size={isMobile ? 28 : 36}
                    className={
                      ['#F7DF1E', '#ED8B00', '#FFCA28', '#FF0000', '#F24E1E'].includes(ball.tech.color)
                        ? styles.iconBlack
                        : styles.iconWhite
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.content}>
        <h2 className={styles.title}>Tech Stack & Tools</h2>
        <p className={styles.description}>
          Frameworks, languages, and platforms I know inside and out.
        </p>
      </div>
    </section>
  );
}

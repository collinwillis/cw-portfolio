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
  SiSupabase
} from 'react-icons/si';
import { TbBrandReactNative } from 'react-icons/tb';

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

const Technologies = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const ballsRef = useRef<TechBall[]>([]);
  const iconsContainerRef = useRef<HTMLDivElement>(null);
  const topWallRef = useRef<Matter.Body | null>(null);
  const [ref, bounds] = useMeasure();
  const [isInView, setIsInView] = useState(false);
  const [ballPositions, setBallPositions] = useState<{ [key: string]: { x: number; y: number; angle: number } }>({});

  // Technology data with React Icons
  const technologies = useMemo<Technology[]>(() => [
    { name: 'JavaScript', icon: SiJavascript, color: '#F7DF1E' },
    { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
    { name: 'Dart', icon: SiDart, color: '#0175C2' },
    { name: 'Java', icon: SiOpenjdk, color: '#ED8B00' },
    { name: 'C#', icon: SiSharp, color: '#239120' },
    { name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
    { name: 'Python', icon: SiPython, color: '#3776AB' },
    { name: 'ReactJS', icon: SiReact, color: '#61DAFB' },
    { name: 'React Native', icon: TbBrandReactNative, color: '#20232A' },
    { name: 'NextJS', icon: SiNextdotjs, color: '#000000' },
    { name: 'AngularJS', icon: SiAngular, color: '#DD0031' },
    { name: 'Svelte', icon: SiSvelte, color: '#FF3E00' },
    { name: 'Flutter', icon: SiFlutter, color: '#02569B' },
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
    { name: 'Supabase', icon: SiSupabase, color: '#3ECF8E' }
  ], []);

  // Update ball positions for icons
  const updateBallPositions = () => {
    if (!engineRef.current) return;
    
    const newPositions: { [key: string]: { x: number; y: number; angle: number } } = {};
    ballsRef.current.forEach(ball => {
      newPositions[ball.id] = {
        x: ball.body.position.x,
        y: ball.body.position.y,
        angle: ball.body.angle
      };
    });
    setBallPositions(newPositions);
  };

  // Initialize Matter.js physics
  useEffect(() => {
    if (!bounds.width || !bounds.height || !isInView) return;

    const width = bounds.width;
    const height = bounds.height;
    const ballRadius = 45; // 90px diameter

    // Create engine with custom gravity
    const engine = Matter.Engine.create();
    engine.world.gravity.y = 1.5;

    // Create renderer (hidden)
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
        showDebug: false
      }
    });

    // Create initial boundaries (without top wall)
    const walls = [
      // Bottom
      Matter.Bodies.rectangle(width / 2, height - 10, width, 20, { 
        isStatic: true,
        render: { fillStyle: 'transparent' }
      }),
      // Left
      Matter.Bodies.rectangle(10, height / 2, 20, height, { 
        isStatic: true,
        render: { fillStyle: 'transparent' }
      }),
      // Right
      Matter.Bodies.rectangle(width - 10, height / 2, 20, height, { 
        isStatic: true,
        render: { fillStyle: 'transparent' }
      })
    ];

    // Create top wall but don't add it initially
    const topWall = Matter.Bodies.rectangle(width / 2, 10, width, 20, { 
      isStatic: true,
      render: { fillStyle: 'transparent' }
    });
    topWallRef.current = topWall;

    // Create balls with staggered drop timing
    const balls: TechBall[] = technologies.map((tech, index) => {
      const x = Math.random() * (width - ballRadius * 2 - 40) + ballRadius + 20;
      const y = -ballRadius - (index * 100); // Stagger vertically with more spacing
      
      const body = Matter.Bodies.circle(x, y, ballRadius, {
        restitution: 0.6,
        friction: 0.1,
        frictionAir: 0.01,
        render: { fillStyle: 'transparent' } // Hide Matter.js rendering
      });

      return {
        id: `ball-${index}`,
        body,
        tech
      };
    });

    ballsRef.current = balls;

    // Add mouse control with improved constraints
    const mouse = Matter.Mouse.create(canvasRef.current!);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.8,
        render: { visible: false }
      }
    });

    // Add all bodies to world (without top wall initially)
    Matter.Composite.add(engine.world, [
      ...walls,
      ...balls.map(ball => ball.body),
      mouseConstraint
    ]);

    // Add top wall after balls have had time to fall (3 seconds)
    setTimeout(() => {
      if (engineRef.current && topWallRef.current) {
        Matter.Composite.add(engineRef.current.world, topWallRef.current);
      }
    }, 3000);

    // Start simulation
    Matter.Render.run(render);
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    // Update positions for React icons
    const updateLoop = () => {
      updateBallPositions();
      requestAnimationFrame(updateLoop);
    };
    updateLoop();

    // Store references
    engineRef.current = engine;
    renderRef.current = render;
    runnerRef.current = runner;

    return () => {
      if (renderRef.current) {
        Matter.Render.stop(renderRef.current);
      }
      if (runnerRef.current && engineRef.current) {
        Matter.Runner.stop(runnerRef.current);
      }
      if (engineRef.current) {
        Matter.Engine.clear(engineRef.current);
      }
    };
  }, [bounds.width, bounds.height, isInView, technologies]);

  // Intersection Observer to trigger animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isInView) {
          setIsInView(true);
        }
      },
      { threshold: 0.2 }
    );

    const currentSection = sectionRef.current;
    if (currentSection) {
      observer.observe(currentSection);
    }

    return () => {
      if (currentSection) {
        observer.unobserve(currentSection);
      }
    };
  }, [isInView]);

  return (
    <section 
      ref={sectionRef}
      className="relative min-h-[600px] bg-white overflow-hidden"
    >
      {/* Header Content */}
      <div className="relative z-20 pt-16 pb-8 pointer-events-none">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Tech Toolkit
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            The technologies I work with daily.
          </p>
        </div>
      </div>

      {/* Physics Canvas Container */}
      <div 
        ref={ref}
        className="absolute inset-0 w-full h-full"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full opacity-0"
          style={{ pointerEvents: 'auto' }}
        />

        {/* React Icons Layer */}
        <div 
          ref={iconsContainerRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {ballsRef.current.map((ball) => {
            const position = ballPositions[ball.id];
            if (!position) return null;

            const IconComponent = ball.tech.icon;
            return (
              <div
                key={ball.id}
                className="absolute transition-none"
                style={{
                  left: position.x - 45,
                  top: position.y - 45,
                  transform: `rotate(${position.angle}rad)`,
                  width: 90,
                  height: 90
                }}
              >
                {/* Ball Background */}
                <div 
                  className="w-[90px] h-[90px] rounded-full shadow-lg flex items-center justify-center"
                  style={{ 
                    backgroundColor: ball.tech.color,
                    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  {/* Icon */}
                  <IconComponent 
                      size={36} 
                      className={[
                        '#F7DF1E', // JavaScript
                        '#ED8B00', // Java
                        '#FFCA28', // Firebase
                        '#FF0000', // Adobe
                        '#F24E1E'  // Figma
                      ].includes(ball.tech.color) ? 'text-black' : 'text-white'}
                    />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none z-10" />
    </section>
  );
};

export default Technologies;
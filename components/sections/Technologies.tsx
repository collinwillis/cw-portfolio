'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Matter from 'matter-js';
import useMeasure from 'react-use-measure';
import { 
  SiReact, 
  SiNextdotjs, 
  SiTypescript, 
  SiTailwindcss, 
  SiNodedotjs, 
  SiPython, 
  SiJavascript, 
  SiGit, 
  SiAwsamplify, 
  SiDocker,
  SiPostgresql,
  SiMongodb
} from 'react-icons/si';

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
  const [ref, bounds] = useMeasure();
  const [isInView, setIsInView] = useState(false);
  const [ballPositions, setBallPositions] = useState<{ [key: string]: { x: number; y: number; angle: number } }>({});

  // Technology data with React Icons
  const technologies = useMemo<Technology[]>(() => [
    { name: 'React', icon: SiReact, color: '#61DAFB' },
    { name: 'Next.js', icon: SiNextdotjs, color: '#000000' },
    { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
    { name: 'Tailwind CSS', icon: SiTailwindcss, color: '#06B6D4' },
    { name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
    { name: 'Python', icon: SiPython, color: '#3776AB' },
    { name: 'JavaScript', icon: SiJavascript, color: '#F7DF1E' },
    { name: 'Git', icon: SiGit, color: '#F05032' },
    { name: 'AWS', icon: SiAwsamplify, color: '#FF9900' },
    { name: 'Docker', icon: SiDocker, color: '#2496ED' },
    { name: 'PostgreSQL', icon: SiPostgresql, color: '#336791' },
    { name: 'MongoDB', icon: SiMongodb, color: '#47A248' }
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
    const ballRadius = 32; // 64px diameter

    // Create engine with custom gravity
    const engine = Matter.Engine.create();
    engine.world.gravity.y = 0.8;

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

    // Create boundaries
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

    // Create balls with staggered drop timing
    const balls: TechBall[] = technologies.map((tech, index) => {
      const x = Math.random() * (width - 100) + 50;
      const y = -ballRadius - (index * 80); // Stagger vertically
      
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

    // Add all bodies to world
    Matter.Composite.add(engine.world, [
      ...walls,
      ...balls.map(ball => ball.body),
      mouseConstraint
    ]);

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
            Technologies
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto leading-relaxed">
            Interactive technologies I work with daily.
            <br />
            Drag them around and watch the physics!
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
                  left: position.x - 32,
                  top: position.y - 32,
                  transform: `rotate(${position.angle}rad)`,
                  width: 64,
                  height: 64
                }}
              >
                {/* Ball Background */}
                <div 
                  className="w-16 h-16 rounded-full shadow-lg flex items-center justify-center"
                  style={{ 
                    backgroundColor: ball.tech.color,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)'
                  }}
                >
                  {/* Icon */}
                  <IconComponent 
                    size={28} 
                    className={ball.tech.color === '#F7DF1E' || ball.tech.color === '#FF9900' ? 'text-black' : 'text-white'}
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
'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Matter from 'matter-js';
import useMeasure from 'react-use-measure';
import { motion } from 'framer-motion';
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
  const [isMobile, setIsMobile] = useState(false);
  
  // Responsive ball sizing
  const ballRadius = isMobile ? 35 : 47.5; // Mobile: 70px, Desktop: 95px diameter
  const ballDiameter = ballRadius * 2;

  // Technology data with React Icons
 const technologies = useMemo<Technology[]>(() => [
  { name: 'JavaScript', icon: SiJavascript, color: '#F7DF1E' },
  { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
  { name: 'Dart', icon: SiDart, color: '#1E88E5' },             // Brighter than original
  { name: 'Java', icon: SiOpenjdk, color: '#ED8B00' },
  { name: 'C#', icon: SiSharp, color: '#512BD4' },              // Unified with .NET
  { name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
  { name: 'Python', icon: SiPython, color: '#3776AB' },
  { name: 'ReactJS', icon: SiReact, color: '#61DAFB' },
  { name: 'React Native', icon: TbBrandReactNative, color: '#61DAFB' }, // Harmonized w/ React
  { name: 'NextJS', icon: SiNextdotjs, color: '#000000' },
  { name: 'AngularJS', icon: SiAngular, color: '#DD0031' },
  { name: 'Svelte', icon: SiSvelte, color: '#FF3E00' },
  { name: 'Flutter', icon: SiFlutter, color: '#42A5F5' },       // Brighter, friendlier blue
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

  // Check for mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize Matter.js physics
  useEffect(() => {
    if (!bounds.width || !bounds.height || !isInView) return;

    const width = bounds.width;
    const height = bounds.height;


    // Create engine with custom gravity and stabilization
    const engine = Matter.Engine.create();
    engine.world.gravity.y = 2.5;
    
    // Enable sleeping to prevent micro-movements
    engine.enableSleeping = true;
    
    // Improve stability with timing settings
    engine.timing.timeScale = 1;
    engine.positionIterations = 6;
    engine.velocityIterations = 4;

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

    // Create initial boundaries (without top wall) with improved friction
    const walls = [
      // Bottom
      Matter.Bodies.rectangle(width / 2, height - 10, width, 20, { 
        isStatic: true,
        friction: 0.9,           // High friction for ground
        restitution: 0.1,        // Low bounce on ground
        render: { fillStyle: 'transparent' }
      }),
      // Left
      Matter.Bodies.rectangle(10, height / 2, 20, height, { 
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        render: { fillStyle: 'transparent' }
      }),
      // Right
      Matter.Bodies.rectangle(width - 10, height / 2, 20, height, { 
        isStatic: true,
        friction: 0.8,
        restitution: 0.2,
        render: { fillStyle: 'transparent' }
      })
    ];

    // Create top wall but don't add it initially
    const topWall = Matter.Bodies.rectangle(width / 2, 10, width, 20, { 
      isStatic: true,
      friction: 0.8,
      restitution: 0.2,
      render: { fillStyle: 'transparent' }
    });
    topWallRef.current = topWall;

    // Create balls with staggered drop timing
    const balls: TechBall[] = technologies.map((tech, index) => {
      const x = Math.random() * (width - ballRadius * 2 - 40) + ballRadius + 20;
      const y = -ballRadius - (index * 100); // Stagger vertically with more spacing
      
      const body = Matter.Bodies.circle(x, y, ballRadius, {
        restitution: 0.3,        // Reduced bounciness
        friction: 0.8,           // Increased surface friction
        frictionAir: 0.02,       // Increased air resistance
        density: 0.001,          // Lighter bodies
        slop: 0.05,              // Collision tolerance
        sleepThreshold: 60,      // Sleep when velocity is low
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

    // Monitor ball positions and add top wall when all balls have fallen past barrier point
    const checkBallPositions = () => {
      if (!engineRef.current || !topWallRef.current) return;
      
      const allBallsBelowBarrier = ballsRef.current.every(ball => 
        ball.body.position.y > 50 // Ensure balls are well below the top barrier (y=10)
      );
      
      if (allBallsBelowBarrier) {
        Matter.Composite.add(engineRef.current.world, topWallRef.current);
      } else {
        // Continue checking every 100ms until all balls have fallen
        setTimeout(checkBallPositions, 100);
      }
    };
    
    // Start monitoring after a brief delay to allow initial physics setup
    setTimeout(checkBallPositions, 500);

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

  // Handle ball size changes on mobile/desktop switch without recreating physics
  useEffect(() => {
    if (!engineRef.current || ballsRef.current.length === 0) return;
    
    // Update existing ball bodies with new radius
    ballsRef.current.forEach(ball => {
      // Scale the body to new radius while preserving position
      Matter.Body.scale(ball.body, ballRadius / (ball.body.circleRadius || ballRadius), ballRadius / (ball.body.circleRadius || ballRadius));
      ball.body.circleRadius = ballRadius;
    });
  }, [isMobile, ballRadius]);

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
          <motion.h2 
            className="text-6xl md:text-7xl font-bold text-red-500 mb-4"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            whileInView={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              transition: {
                duration: 0.8,
                ease: [0.25, 0.46, 0.45, 0.94], // Apple's signature easing
                delay: 0.1
              }
            }}
            viewport={{ once: true, amount: 0.3 }}
          >
            My Tech Stack
          </motion.h2>
          <motion.p 
            className="text-xl text-gray-600 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ 
              opacity: 1, 
              y: 0,
              transition: {
                duration: 0.7,
                ease: [0.25, 0.46, 0.45, 0.94],
                delay: 0.3
              }
            }}
            viewport={{ once: true, amount: 0.3 }}
          >
            Frameworks, languages, and platforms I know inside and out.
          </motion.p>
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
                  left: position.x - ballRadius,
                  top: position.y - ballRadius,
                  transform: `rotate(${position.angle}rad)`,
                  width: ballDiameter,
                  height: ballDiameter
                }}
              >
                {/* Ball Background */}
                <div 
                  className="rounded-full shadow-lg flex items-center justify-center"
                  style={{ 
                    width: ballDiameter,
                    height: ballDiameter,
                    backgroundColor: ball.tech.color,
                    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  {/* Icon */}
                  <IconComponent 
                      size={isMobile ? 28 : 36} 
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


    </section>
  );
};

export default Technologies;
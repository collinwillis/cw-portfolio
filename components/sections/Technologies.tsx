'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Matter from 'matter-js';

const Technologies = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const [isInView, setIsInView] = useState(false);

  // Technology data for marbles
  const technologies = useMemo(() => [
    { name: 'React', color: '#61DAFB' },
    { name: 'Next.js', color: '#000000' },
    { name: 'TypeScript', color: '#3178C6' },
    { name: 'Tailwind', color: '#06B6D4' },
    { name: 'Node.js', color: '#339933' },
    { name: 'Python', color: '#3776AB' },
    { name: 'JavaScript', color: '#F7DF1E' },
    { name: 'Git', color: '#F05032' },
    { name: 'AWS', color: '#FF9900' },
    { name: 'Docker', color: '#2496ED' }
  ], []);

  useEffect(() => {
    if (!canvasRef.current || !isInView) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Create engine
    const engine = Matter.Engine.create();
    const world = engine.world;

    // Create renderer
    const render = Matter.Render.create({
      canvas: canvas,
      engine: engine,
      options: {
        width: width,
        height: height,
        wireframes: false,
        background: 'transparent',
        showAngleIndicator: false,
        showVelocity: false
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

    // Create marbles for each technology
    const marbles = technologies.map((tech, index) => {
      const x = (width / technologies.length) * index + 50 + Math.random() * 100;
      const y = -50 - Math.random() * 200; // Start above the container
      
      return Matter.Bodies.circle(x, y, 25, {
        restitution: 0.7,
        friction: 0.001,
        frictionAir: 0.01,
        render: {
          fillStyle: tech.color,
          strokeStyle: '#ffffff',
          lineWidth: 2
        },
        label: tech.name
      });
    });

    // Add mouse control
    const mouse = Matter.Mouse.create(canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false
        }
      }
    });

    // Add bodies to world
    Matter.Composite.add(world, [...walls, ...marbles, mouseConstraint]);

    // Start render and runner
    Matter.Render.run(render);
    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    // Store references for cleanup
    engineRef.current = engine;
    renderRef.current = render;
    runnerRef.current = runner;

    // Handle canvas resize
    const handleResize = () => {
      const newRect = canvas.getBoundingClientRect();
      render.canvas.width = newRect.width;
      render.canvas.height = newRect.height;
      render.options.width = newRect.width;
      render.options.height = newRect.height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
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
  }, [isInView, technologies]);

  // Intersection Observer to trigger animation when in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      {
        threshold: 0.3
      }
    );

    const section = canvasRef.current?.parentElement;
    if (section) {
      observer.observe(section);
    }

    return () => {
      if (section) {
        observer.unobserve(section);
      }
    };
  }, []);

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Technologies
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Interactive with the technologies I work with - drag and drop the marbles around!
          </p>
        </div>
        
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full h-96 border border-gray-200 rounded-lg bg-white shadow-lg"
            style={{ display: 'block' }}
          />
          
          {/* Technology labels overlay */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {technologies.map((tech, index) => (
                <span
                  key={index}
                  className="px-3 py-1 text-sm font-medium text-white rounded-full shadow-sm"
                  style={{ backgroundColor: tech.color }}
                >
                  {tech.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Technologies;
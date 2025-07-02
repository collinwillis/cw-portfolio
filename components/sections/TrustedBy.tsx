"use client";

import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef } from "react";

// Card data matching Jeton's design - all cards stack in center with depth variations
const cards = [
  {
    id: 1,
    type: "exchange",
    amount: "€500.00",
    status: "Approved",
    bgColor: "bg-secondary-green",
    startX: -400,
    startY: -300,
    finalX: 0,
    finalY: 0,
    zIndex: 5,
    finalScale: 1,
    finalRotation: 0
  },
  {
    id: 2,
    type: "balance",
    amount: "€100",
    currency: "EUR",
    bgColor: "bg-secondary-blue",
    startX: 400,
    startY: -300,
    finalX: 0,
    finalY: 0,
    zIndex: 4,
    finalScale: 0.98,
    finalRotation: 2
  },
  {
    id: 3,
    type: "profile",
    user: "Jane Thomas",
    status: "Secure payment",
    bgColor: "bg-secondary-purple",
    startX: -400,
    startY: 300,
    finalX: 0,
    finalY: 0,
    zIndex: 3,
    finalScale: 0.96,
    finalRotation: -2
  },
  {
    id: 4,
    type: "notification",
    message: "Enjoy the coffee!",
    bgColor: "bg-secondary-orange",
    startX: 400,
    startY: 300,
    finalX: 0,
    finalY: 0,
    zIndex: 2,
    finalScale: 0.94,
    finalRotation: 3
  },
  {
    id: 5,
    type: "payment",
    user: "Alex Chen",
    status: "Processing",
    bgColor: "bg-neutral-200",
    startX: 0,
    startY: -400,
    finalX: 0,
    finalY: 0,
    zIndex: 1,
    finalScale: 0.92,
    finalRotation: -3
  }
];

interface CardProps {
  card: typeof cards[0];
  scrollProgress: MotionValue<number>;
}

// Card component with proper scroll animations
function AnimatedCard({ card, scrollProgress }: CardProps) {
  // Each card animates in during a specific scroll range
  const cardDelay = (card.id - 1) * 0.05;
  const animationStart = 0.2 + cardDelay;
  const animationEnd = 0.7 + cardDelay;
  
  // Transform positions based on scroll
  const x = useTransform(
    scrollProgress,
    [animationStart, animationEnd],
    [card.startX, card.finalX]
  );
  
  const y = useTransform(
    scrollProgress,
    [animationStart, animationEnd],
    [card.startY, card.finalY]
  );
  
  const opacity = useTransform(
    scrollProgress,
    [animationStart, animationStart + 0.1],
    [0, 1]
  );
  
  const scale = useTransform(
    scrollProgress,
    [animationStart, animationEnd],
    [0.8, card.finalScale]
  );
  
  const rotate = useTransform(
    scrollProgress,
    [animationStart, animationEnd],
    [0, card.finalRotation]
  );

  // Card content based on type
  const renderCardContent = () => {
    switch (card.type) {
      case "exchange":
        return (
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-secondary-green text-sm font-bold">↗</span>
              </div>
              <span className="text-sm text-white font-medium">Exchange</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-2">{card.amount}</div>
              <div className="text-sm text-white/70 mb-3">+ zł2,179.92</div>
              <div className="px-3 py-1.5 bg-white/20 text-white text-sm rounded-full inline-block">
                {card.status}
              </div>
            </div>
          </div>
        );
        
      case "balance":
        return (
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
                <span className="text-secondary-blue text-sm font-bold">€</span>
              </div>
              <span className="text-sm text-white">{card.currency}</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-2">{card.amount}</div>
              <div className="text-sm text-white/70 mb-3">Balance: €4,921.22</div>
              <button className="w-full py-2 bg-white text-secondary-blue text-sm rounded-lg font-medium">
                Send
              </button>
            </div>
          </div>
        );
        
      case "profile":
        return (
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-secondary-purple text-sm font-bold">
                  {card.user?.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="text-sm font-medium text-white">{card.user}</div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm text-white/70 mb-3">
                <span>🔒</span>
                <span>{card.status}</span>
              </div>
              <button className="w-full py-2 bg-white text-secondary-purple text-sm rounded-lg font-medium">
                Send
              </button>
            </div>
          </div>
        );
        
      case "notification":
        return (
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <span className="text-secondary-orange text-sm">☕</span>
              </div>
              <span className="text-sm font-medium text-white">{card.message}</span>
            </div>
            <div className="w-full h-16 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white/70 text-sm">Coffee Image</span>
            </div>
          </div>
        );
        
      case "payment":
      default:
        return (
          <div className="p-6 h-full flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {card.user?.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="text-sm font-medium text-neutral-800">{card.user}</div>
            </div>
            <div>
              <div className="text-sm text-neutral-600 mb-3">{card.status}</div>
              <button className="w-full py-2 bg-neutral-800 text-white text-sm rounded-lg font-medium">
                Process
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <motion.div
      style={{ 
        x, 
        y, 
        opacity, 
        scale, 
        rotate,
        zIndex: card.zIndex 
      }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <div className={`w-[264px] h-[192px] ${card.bgColor} rounded-2xl shadow-2xl overflow-hidden`}>
        {renderCardContent()}
      </div>
    </motion.div>
  );
}

export default function TrustedBy() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll progress through the entire section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  // Heading transforms - scale down to match Jeton's exact proportions (0.3618)
  const headingScale = useTransform(scrollYProgress, [0.3, 0.8], [1, 0.3618]);
  const headingOpacity = useTransform(scrollYProgress, [0.6, 0.9], [1, 0]);

  return (
    <section 
      ref={containerRef} 
      className="relative h-[400vh] bg-background"
    >
      {/* Sticky container that pins the content */}
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        
        {/* Centered headline that gets covered by cards */}
        <motion.div
          style={{
            scale: headingScale,
            opacity: headingOpacity
          }}
          className="relative z-0 text-center"
        >
          <h2 className="text-8xl font-bold leading-tight text-primary">
            Trusted by
            <br />
            leading teams
          </h2>
        </motion.div>

        {/* Animated cards that stack on top of the headline */}
        <div className="absolute inset-0">
          {cards.map((card) => (
            <AnimatedCard
              key={card.id}
              card={card}
              scrollProgress={scrollYProgress}
            />
          ))}
        </div>
        
      </div>
    </section>
  );
}
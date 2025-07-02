"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

// Card data matching Jeton's design - positioned in radial layout
const cards = [
  {
    id: 1,
    type: "exchange",
    amount: "€500.00",
    status: "Approved",
    bgColor: "bg-green-500",
    startX: -400,
    startY: -300,
    finalX: -200,
    finalY: -120
  },
  {
    id: 2,
    type: "balance",
    amount: "€100",
    currency: "EUR",
    bgColor: "bg-blue-500",
    startX: 400,
    startY: -300,
    finalX: 180,
    finalY: -80
  },
  {
    id: 3,
    type: "profile",
    user: "Jane Thomas",
    status: "Secure payment",
    bgColor: "bg-purple-500",
    startX: -400,
    startY: 300,
    finalX: -180,
    finalY: 140
  },
  {
    id: 4,
    type: "notification",
    message: "Enjoy the coffee!",
    bgColor: "bg-orange-500",
    startX: 400,
    startY: 300,
    finalX: 160,
    finalY: 160
  },
  {
    id: 5,
    type: "payment",
    user: "Alex Chen",
    status: "Processing",
    bgColor: "bg-gray-200",
    startX: 0,
    startY: -400,
    finalX: 0,
    finalY: -200
  }
];

interface CardProps {
  card: typeof cards[0];
  scrollProgress: any;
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
    [0.8, 1]
  );

  // Card content based on type
  const renderCardContent = () => {
    switch (card.type) {
      case "exchange":
        return (
          <div className="p-4 h-full flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                <span className="text-green-600 text-xs font-bold">↗</span>
              </div>
              <span className="text-xs text-white font-medium">Exchange</span>
            </div>
            <div>
              <div className="text-xl font-bold text-white mb-1">{card.amount}</div>
              <div className="text-xs text-white/70 mb-2">+ zł2,179.92</div>
              <div className="px-2 py-1 bg-white/20 text-white text-xs rounded-full inline-block">
                {card.status}
              </div>
            </div>
          </div>
        );
        
      case "balance":
        return (
          <div className="p-4 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-xs font-bold">€</span>
              </div>
              <span className="text-xs text-white">{card.currency}</span>
            </div>
            <div>
              <div className="text-xl font-bold text-white mb-1">{card.amount}</div>
              <div className="text-xs text-white/70 mb-2">Balance: €4,921.22</div>
              <button className="w-full py-1.5 bg-white text-blue-600 text-xs rounded-lg font-medium">
                Send
              </button>
            </div>
          </div>
        );
        
      case "profile":
        return (
          <div className="p-4 h-full flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-xs font-bold">
                  {card.user?.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="text-xs font-medium text-white">{card.user}</div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-xs text-white/70 mb-2">
                <span>🔒</span>
                <span>{card.status}</span>
              </div>
              <button className="w-full py-1.5 bg-white text-purple-600 text-xs rounded-lg font-medium">
                Send
              </button>
            </div>
          </div>
        );
        
      case "notification":
        return (
          <div className="p-4 h-full flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center">
                <span className="text-orange-600 text-xs">☕</span>
              </div>
              <span className="text-xs font-medium text-white">{card.message}</span>
            </div>
            <div className="w-full h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white/70 text-xs">Coffee Image</span>
            </div>
          </div>
        );
        
      case "payment":
      default:
        return (
          <div className="p-4 h-full flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {card.user?.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="text-xs font-medium text-gray-800">{card.user}</div>
            </div>
            <div>
              <div className="text-xs text-gray-600 mb-2">{card.status}</div>
              <button className="w-full py-1.5 bg-gray-800 text-white text-xs rounded-lg font-medium">
                Process
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <motion.div
      style={{ x, y, opacity, scale }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
    >
      <div className={`w-52 h-32 ${card.bgColor} rounded-xl shadow-2xl overflow-hidden`}>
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

  // Heading transforms - subtle scale down as cards animate in
  const headingScale = useTransform(scrollYProgress, [0.3, 0.8], [1, 0.85]);
  const headingOpacity = useTransform(scrollYProgress, [0.6, 0.9], [1, 0.7]);

  return (
    <section 
      ref={containerRef} 
      className="relative h-[400vh] bg-white"
    >
      {/* Sticky container that pins the content */}
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        
        {/* Centered headline that stays pinned */}
        <motion.div
          style={{
            scale: headingScale,
            opacity: headingOpacity
          }}
          className="relative z-10 text-center"
        >
          <h2 className="text-7xl font-bold leading-tight text-red-500">
            Trusted by
            <br />
            leading teams
          </h2>
        </motion.div>

        {/* Animated cards that cluster around the headline */}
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
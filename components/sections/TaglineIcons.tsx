"use client";

import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef } from "react";

// Refined tagline data with Web/Mobile/Desktop and matching colors
const taglines = [
  {
    id: 1,
    label: "Web",
    color: "var(--color-secondary-green)",
    bgColor: "bg-green-500",
    shadowColor: "shadow-green-500/20",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="10"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <path d="m8 2a15.3 15.3 0 0 1 0 20"/>
        <path d="m16 2a15.3 15.3 0 0 0 0 20"/>
      </svg>
    )
  },
  {
    id: 2,
    label: "Mobile",
    color: "var(--color-secondary-blue)",
    bgColor: "bg-blue-500",
    shadowColor: "shadow-blue-500/20",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/>
        <line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    )
  },
  {
    id: 3,
    label: "Desktop",
    color: "var(--color-secondary-pink)",
    bgColor: "bg-pink-500",
    shadowColor: "shadow-pink-500/20",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect width="20" height="14" x="2" y="3" rx="2" ry="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    )
  }
];

interface TaglineItemProps {
  tagline: typeof taglines[0];
  scrollProgress: MotionValue<number>;
  index: number;
}

function TaglineItem({ tagline, scrollProgress, index }: TaglineItemProps) {
  // Sequential appearance - each item waits for previous to settle
  const itemDelay = index * 0.22; // Slightly tighter timing
  const animationStart = itemDelay;
  const settlePoint = animationStart + 0.12; // Faster settle
  const animationEnd = animationStart + 0.18; // Snappier total animation
  
  // Instant opacity reveal for maximum impact
  const opacity = useTransform(
    scrollProgress,
    [animationStart, animationStart + 0.03],
    [0, 1]
  );
  
  // Enhanced bouncy Y animation with more dramatic overshoot
  const y = useTransform(
    scrollProgress,
    [animationStart, settlePoint, animationEnd],
    [150, -12, 0] // Bigger entrance, more overshoot
  );
  
  // More pronounced scale bounce for collision effect
  const scale = useTransform(
    scrollProgress,
    [animationStart, settlePoint, animationEnd],
    [0.6, 1.15, 1.0] // More dramatic scale bounce
  );

  return (
    <motion.div
      style={{ 
        opacity, 
        y,
        scale
      }}
      transition={{
        type: "spring",
        damping: 12,
        stiffness: 350,
        mass: 0.7
      }}
      className="flex items-center justify-center gap-8"
    >
      {/* Larger, more prominent icon card */}
      <motion.div 
        className={`w-24 h-24 ${tagline.bgColor} rounded-3xl flex items-center justify-center text-white shadow-2xl`}
        style={{ 
          boxShadow: `0 20px 60px ${tagline.color}30, 0 8px 30px ${tagline.color}25, inset 0 1px 0 rgba(255,255,255,0.2)`
        }}
        whileHover={{ 
          scale: 1.08,
          boxShadow: `0 25px 80px ${tagline.color}40, 0 10px 40px ${tagline.color}30`
        }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
      >
        <div className="scale-125">
          {tagline.icon}
        </div>
      </motion.div>
      
      {/* Larger, bolder typography with premium styling */}
      <motion.span 
        className="text-8xl font-black tracking-tighter text-foreground"
        style={{
          letterSpacing: "-0.04em",
          fontWeight: 900,
          textShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}
        whileHover={{
          scale: 1.02,
          textShadow: "0 4px 8px rgba(0,0,0,0.15)"
        }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        {tagline.label}
      </motion.span>
    </motion.div>
  );
}

export default function TaglineIcons() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Optimized scroll range for fast, snappy animations
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  return (
    <section 
      ref={containerRef} 
      className="relative h-[250vh] bg-background"
    >
      {/* Sticky container with faster scroll hijacking */}
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        
        {/* Vertical column with generous spacing for larger items */}
        <div className="flex flex-col items-center justify-center space-y-20">
          {taglines.map((tagline, index) => (
            <TaglineItem
              key={tagline.id}
              tagline={tagline}
              scrollProgress={scrollYProgress}
              index={index}
            />
          ))}
        </div>
        
      </div>
    </section>
  );
}
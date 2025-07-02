"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

// Refined tagline data with Web/Mobile/Desktop and matching colors
const taglines = [
  {
    id: 1,
    label: "Web",
    color: "#34C771",
    bgColor: "bg-[#34C771]",
    shadowColor: "shadow-[#34C771]/20",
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
    color: "#477EE9",
    bgColor: "bg-[#477EE9]",
    shadowColor: "shadow-[#477EE9]/20",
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
    color: "#FB2D54",
    bgColor: "bg-[#FB2D54]",
    shadowColor: "shadow-[#FB2D54]/20",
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
  scrollProgress: any;
  index: number;
}

function TaglineItem({ tagline, scrollProgress, index }: TaglineItemProps) {
  // Sequential appearance - each item waits for previous to settle
  const itemDelay = index * 0.25; // 25% spacing between items
  const animationStart = itemDelay;
  const settlePoint = animationStart + 0.15; // Fast settle time
  const animationEnd = animationStart + 0.2; // Quick total animation
  
  // Fast, snappy opacity reveal
  const opacity = useTransform(
    scrollProgress,
    [animationStart, animationStart + 0.05],
    [0, 1]
  );
  
  // Bouncy Y animation - starts from below, overshoots, then settles
  const y = useTransform(
    scrollProgress,
    [animationStart, settlePoint, animationEnd],
    [120, -8, 0] // Overshoot then settle for bounce effect
  );
  
  // Scale with collision bounce effect
  const scale = useTransform(
    scrollProgress,
    [animationStart, settlePoint, animationEnd],
    [0.7, 1.1, 1.0] // Scale up past target, then settle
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
        damping: 15,
        stiffness: 300,
        mass: 0.8
      }}
      className="flex items-center justify-center gap-6"
    >
      {/* Icon card with enhanced bounce styling */}
      <motion.div 
        className={`w-16 h-16 ${tagline.bgColor} rounded-2xl flex items-center justify-center text-white shadow-xl`}
        style={{ 
          boxShadow: `0 12px 40px ${tagline.color}25, 0 6px 20px ${tagline.color}20`
        }}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 10 }}
      >
        {tagline.icon}
      </motion.div>
      
      {/* Typography with collision emphasis */}
      <motion.span 
        className="text-7xl font-bold tracking-tight text-gray-900"
        style={{
          letterSpacing: "-0.03em",
          fontWeight: 700
        }}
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
      className="relative h-[250vh] bg-white"
    >
      {/* Sticky container with faster scroll hijacking */}
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        
        {/* Vertical column with even spacing */}
        <div className="flex flex-col items-center justify-center space-y-16">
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
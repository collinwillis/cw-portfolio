"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mail } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden" style={{ background: 'linear-gradient(135deg, #FF6B47 0%, #FF8A3D 100%)' }}>
      {/* Background gradient overlay for depth */}
      <div className="absolute inset-0 opacity-80" style={{ background: 'linear-gradient(135deg, #F687B3 0%, #FF6B47 50%, #FF8A3D 100%)' }} />
      
      {/* Animated background shapes inspired by reference */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Large floating orbs - positioned like reference design */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.4, scale: 1 }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          className="absolute top-16 right-20 w-80 h-80 rounded-full blur-2xl"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 50%, transparent 100%)' }}
        />
        
        {/* Secondary floating shapes for visual interest */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 0.3, scale: 1.1 }}
          transition={{ duration: 15, repeat: Infinity, repeatType: "reverse", ease: "easeInOut", delay: 2 }}
          className="absolute bottom-20 left-10 w-64 h-64 rounded-full blur-xl"
          style={{ background: 'radial-gradient(circle, rgba(246,135,179,0.4) 0%, rgba(255,255,255,0.2) 70%, transparent 100%)' }}
        />
      </div>

      {/* Main content container - perfectly fitted to viewport */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 h-full flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Left content - Refined typography and spacing */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="text-left space-y-6"
          >
            {/* Poetic headline with generous spacing */}
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
              className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight max-w-[16ch]"
            >
              Crafting digital{" "}
              <span className="block">
                experiences{" "}
                <span className="text-white/90">with heart</span>
              </span>
            </motion.h1>

            {/* Concise subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
              className="text-xl md:text-2xl font-medium"
              style={{ color: 'rgba(255, 255, 255, 0.9)' }}
            >
              Full Stack Developer — Product-driven & design-minded.
            </motion.p>

            {/* Refined button layout */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
              className="flex gap-4 flex-wrap pt-2"
            >
              {/* Primary CTA with gradient */}
              <Button
                size="lg"
                className="font-semibold px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group border-0"
                style={{ 
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  color: '#FF6B47'
                }}
              >
                View My Work
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
              </Button>
              
              {/* Secondary CTA */}
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-white/80 text-white hover:bg-white font-medium px-8 py-4 text-lg rounded-xl backdrop-blur-sm bg-white/10 transition-all duration-300 hover:border-white"
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#FF6B47';
                  e.currentTarget.style.backgroundColor = 'white';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                <Mail className="mr-2 h-5 w-5" />
                Get In Touch
              </Button>
            </motion.div>
          </motion.div>

          {/* Right visual element - centered and refined */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
            className="relative flex items-center justify-center"
          >
            {/* Main 3D-inspired visual container - centered vertically */}
            <div className="relative w-80 h-80 lg:w-96 lg:h-96 flex items-center justify-center">
              
              {/* Main floating glass-morphic shape */}
              <motion.div
                initial={{ y: 0 }}
                animate={{ 
                  y: [-8, 8, -8],
                  rotateZ: [0, 2, 0, -2, 0]
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ 
                  scale: 1.02,
                  rotateY: 5,
                  transition: { duration: 0.3 }
                }}
                className="relative w-72 h-72 rounded-3xl backdrop-blur-md border border-white/30 shadow-2xl"
                style={{ 
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 100%)',
                  boxShadow: '0 25px 50px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.3)'
                }}
              >
                {/* Floating accent shapes inside main container */}
                <motion.div
                  animate={{ 
                    y: [-10, 10, -10],
                    rotateZ: [0, 15, 0]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-8 right-8 w-16 h-16 rounded-2xl backdrop-blur-sm border border-white/40 shadow-xl"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.2) 100%)'
                  }}
                />
                
                <motion.div
                  animate={{ 
                    y: [15, -15, 15],
                    rotateZ: [0, -10, 0]
                  }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-12 left-8 w-12 h-32 rounded-full backdrop-blur-sm border border-white/30 shadow-lg"
                  style={{ 
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)'
                  }}
                />
                
                {/* Central logo/monogram */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0, rotateY: 180 }}
                    animate={{ scale: 1, rotateY: 0 }}
                    transition={{ duration: 1, delay: 1, ease: "easeOut" }}
                    whileHover={{ scale: 1.1, rotateY: 10 }}
                    className="relative"
                  >
                    <div 
                      className="w-32 h-32 rounded-full backdrop-blur-md border-2 border-white/40 flex items-center justify-center shadow-2xl"
                      style={{ 
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.15) 100%)',
                        boxShadow: '0 15px 35px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.4)'
                      }}
                    >
                      <span className="text-4xl font-bold text-white/90 font-display">CW</span>
                    </div>
                    
                    {/* Enhanced glow effect */}
                    <div 
                      className="absolute inset-0 rounded-full blur-lg -z-10"
                      style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)' }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Enhanced scroll indicator - positioned at bottom */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 2, ease: "easeOut" }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="relative cursor-pointer"
        >
          <div className="w-6 h-10 border-2 border-white/70 rounded-full flex justify-center backdrop-blur-sm">
            <motion.div
              animate={{ 
                y: [0, 12, 0],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-1 h-3 bg-white rounded-full mt-2"
            />
          </div>
          
          {/* Enhanced glow around scroll indicator */}
          <div 
            className="absolute inset-0 rounded-full blur-sm -z-10 opacity-60"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)' }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
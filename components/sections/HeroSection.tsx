// components/sections/HeroSection.tsx
"use client";

import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // Track scroll progress of this section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });

  // Parallax effect for background image
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.5, 0]);

  return (
    <section
      ref={sectionRef}
      id="hero"
    >
      <div className="
        min-h-[calc(100svh-4rem)] md:min-h-screen w-full
        bg-black text-white
        relative
        flex
        overflow-hidden
        -mt-4
      ">
        {/* 1. bg img with parallax effect */}
        <motion.div
          style={{ y: backgroundY, opacity }}
          className="absolute inset-0"
        >
          <Image
            src="/images/hero_background.jpg"
            alt="Hero background image"
            fill
            style={{ objectFit: 'cover' }}
            className="opacity-30"
          />
        </motion.div>

        {/* 2. Main content area (left side) */}
        <div className="
          flex-grow relative z-10
          flex items-center
          px-5 sm:px-8 md:px-16
        ">
          <div className="w-full">
            <motion.h2
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                ease: "easeOut",
                staggerChildren: 0.2
              }}
              className="
                text-[clamp(3.25rem,14vw,10rem)] xl:text-[14rem]
                font-bold text-left
                bg-clip-text
                bg-[repeating-linear-gradient(135deg,#ffffff,#ffffff_3px,transparent_3px,transparent_8px)]
                leading-none
              "
            >
              <p>TOHRU</p>
              <div className="grid">
                <p>DJUNAEDI</p>

                {/* The container below manages the alignment of 'SATO' and the description */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end w-full gap-3 sm:gap-4">
                  <p>SATO</p>

                  <div className="text-left sm:text-right text-white">
                    <p className="font-bold text-xl sm:text-2xl md:text-4xl tracking-wide">
                      DEVELOPER
                    </p>
                  </div>
                </div>
              </div>
            </motion.h2>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import ProjectCard from "./ProjectCard";
import type { ProjectProps } from "./projectProps";

export default function ProjectsSection({
  projects,
}: {
  projects: ProjectProps[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  // Track scroll progress for animations
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  // Animate the yellow sidebar
  const sidebarX = useTransform(scrollYProgress, [0, 0.3], [-100, 0]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0.5]);

  const safeLength = projects.length;
  const activeIndex = safeLength > 0 ? currentIndex % safeLength : 0;

  const handleNext = () => {
    if (safeLength === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex + 1) % safeLength);
  };

  const handlePrevious = () => {
    if (safeLength === 0) return;
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? safeLength - 1 : prevIndex - 1
    );
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="
        min-h-screen w-full
        flex
        text-black
        mt-0 md:-mt-24
      "
    >
      {/* sidebar with slide-in animation */}
      <motion.div
        style={{ x: sidebarX }}
        className="
          w-3 sm:w-12 md:w-20 lg:w-32
          bg-[#fdfd1f]
          -z-20
          flex-shrink-0
          relative overflow-hidden
        "
      >
        <h2 className="
          hidden sm:block
          text-6xl md:text-[9rem] lg:text-[12rem] font-bold text-[#bfbf17]
          transform -translate-x-1/5
          rotate-90
          whitespace-nowrap
        ">
          PORTFOLIO
        </h2>
      </motion.div>

      {/* main contents*/}
      <div className="
        flex-grow
        min-w-0
        overflow-hidden
        pb-10
        relative
      ">
        {/* Project Title */}
        <motion.h2
          style={{ opacity: titleOpacity }}
          initial={{ opacity: 0, x: -100 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="
            text-5xl sm:text-7xl md:text-[9rem] lg:text-[14rem] font-bold text-left leading-none
            px-4 sm:px-6 md:px-12 pt-6 md:pt-0
            text-transparent bg-clip-text
            bg-[repeating-linear-gradient(135deg,#808080_0px,#808080_3px,transparent_3px,transparent_12px)]
            -mt-2 -z-20
          "
        >
          PROJECTS
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          style={{ transformOrigin: "left" }}
          className="
            h-4 md:h-6
            mx-4 sm:mx-6 md:ml-14 md:mr-40 lg:mr-150
            bg-[linear-gradient(to_right,#000000_20%,#fdfd1f_20%)]
            mt-3 md:mt-0
            mb-6 md:mb-16
          "
        ></motion.div>

        {/* Mobile top project switcher */}
        {safeLength > 1 && (
          <div className="md:hidden flex items-center justify-between px-4 mb-4">
            <button
              type="button"
              onClick={handlePrevious}
              className="px-4 py-2 rounded-lg bg-black text-[#fdfd1f] font-bold text-sm active:scale-95 transition-transform"
              aria-label="Previous project"
            >
              &lt; PREV
            </button>
            <span className="text-sm font-mono font-bold text-black bg-[#fdfd1f] px-3 py-1 rounded-md">
              {activeIndex + 1} / {safeLength}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-black text-[#fdfd1f] font-bold text-sm active:scale-95 transition-transform"
              aria-label="Next project"
            >
              NEXT &gt;
            </button>
          </div>
        )}

        {/* Desktop next-prev buttons */}
        {safeLength > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="hidden md:flex absolute bottom-24 right-20 gap-4 z-10"
          >
            <motion.button
              onClick={handlePrevious}
              whileHover={{ scale: 1.1, rotate: -5 }}
              whileTap={{ scale: 0.95 }}
              className="
                text-yellow-400
                hover:text-yellow-200
                font-bold text-8xl
                w-14 h-14 flex items-center justify-center
                transition-colors
              "
              aria-label="Previous project"
            >
              &lt;
            </motion.button>
            <motion.button
              onClick={handleNext}
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="
                text-yellow-400
                hover:text-yellow-200
                font-bold text-8xl
                w-14 h-14 flex items-center justify-center
                transition-colors
              "
              aria-label="Next project"
            >
              &gt;
            </motion.button>
          </motion.div>
        )}

        {/* Project Card */}
        {safeLength > 0 ? (
          <ProjectCard project={projects[activeIndex]} />
        ) : (
          <div className="px-6 py-12 text-center text-gray-600">
            No projects configured yet.
          </div>
        )}

        {/* Mobile bottom project switcher */}
        {safeLength > 1 && (
          <div className="md:hidden flex items-center justify-between px-4 mt-4">
            <button
              type="button"
              onClick={handlePrevious}
              className="px-4 py-2 rounded-lg bg-black text-[#fdfd1f] font-bold text-sm active:scale-95 transition-transform"
              aria-label="Previous project"
            >
              &lt; PREV
            </button>
            <span className="text-sm font-mono font-bold text-black bg-[#fdfd1f] px-3 py-1 rounded-md">
              {activeIndex + 1} / {safeLength}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-black text-[#fdfd1f] font-bold text-sm active:scale-95 transition-transform"
              aria-label="Next project"
            >
              NEXT &gt;
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

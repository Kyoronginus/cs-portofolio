"use client";

import YouTubeFacade from "../../YoutubeFacade";
import Image from "next/image";
import Model from "../../3d/Model";
import { Model as ChibiModel } from "../../3d/jsxModels/chibi";
import { Model as FibonacciModel } from "../../3d/jsxModels/fibonacci";
import { Model as MimuchiModel } from "../../3d/jsxModels/mimuchi";
import type { ProjectProps } from "./projectProps";
import type { ModelKey } from "@/lib/portfolioTypes";
import { motion, AnimatePresence } from "framer-motion";

function ProjectModelContent({ modelKey }: { modelKey?: ModelKey | null }) {
  switch (modelKey) {
    case "chibi":
      return <ChibiModel />;
    case "fibonacci":
      return <FibonacciModel />;
    case "mimuchi":
      return <MimuchiModel />;
    default:
      return null;
  }
}

export default function ProjectCard({ project }: { project: ProjectProps }) {
  const hasModel = Boolean(project.modelKey);
  const showMascotVideo = Boolean(
    project.mascotVideo?.src && project.mascotVideo.width > 0
  );
  const showMascotTitle = Boolean(
    project.mascotTitle?.src && project.mascotTitle.width > 0
  );

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={project.id}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="w-full p-3 sm:p-6"
      >
        <div className="p-0 md:p-8 relative">
          {/* VIDEO PREVIEW */}
          <div className="aspect-video mt-0 md:-mt-20 bg-black/50 rounded-lg mb-6 md:mb-8 overflow-hidden">
            <YouTubeFacade
              videoId={project.videoId}
              title={project.title}
            />
          </div>

          {/* Mascot Video */}
          {showMascotVideo && project.mascotVideo && (
            <Image
              src={project.mascotVideo.src}
              alt="Mascot peeking"
              width={project.mascotVideo.width}
              height={project.mascotVideo.height}
              className="hidden md:block absolute -z-10 -mt-100 top-0 right-0 animate-slide-horizontal pointer-events-none"
            />
          )}

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Title and Description */}
            <div className="md:col-span-2 min-w-0">
              <div className="flex items-center gap-3">
                <h3 className="text-3xl sm:text-5xl md:text-7xl lg:text-9xl font-bold text-[#000000] mb-4 md:mb-10 break-words leading-tight">
                  {project.title}
                </h3>

                {/* Mascot Title */}
                {showMascotTitle && project.mascotTitle && (
                  <Image
                    src={project.mascotTitle.src}
                    alt="Mascot peeking"
                    width={project.mascotTitle.width}
                    height={project.mascotTitle.height}
                    className="w-16 h-16 sm:w-28 sm:h-28 md:w-[240px] md:h-[240px] lg:w-[300px] lg:h-[300px] object-contain shrink-0 z-0 md:mr-10 animate-rotate-stepped pointer-events-none"
                  />
                )}
              </div>

              <p className="text-gray-900 mt-2 md:mt-6 mb-6 md:mb-8 text-base sm:text-lg leading-relaxed">
                {project.description}
              </p>

              {/* Techstacks */}
              <div>
                <h4 className="text-xl sm:text-2xl font-semibold mb-3 md:mb-4 text-black-200">
                  Techstacks
                </h4>
                <div className="flex flex-wrap gap-2.5 sm:gap-4">
                  {project.techstacks.map((tech: string, index: number) => (
                    <div
                      key={`${tech}-${index}`}
                      className={
                        index < 2
                          ? "bg-[#fdfd1f]/90 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-mono"
                          : "bg-gray-300 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-mono"
                      }
                    >
                      {tech}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3D Model Container */}
            <div
              className={
                hasModel
                  ? "w-full max-w-[280px] sm:max-w-sm md:max-w-none mx-auto aspect-square rounded-lg overflow-hidden relative"
                  : "hidden md:block w-full aspect-square rounded-lg overflow-hidden relative"
              }
            >
              {hasModel ? (
                <Model>
                  <ProjectModelContent modelKey={project.modelKey} />
                </Model>
              ) : (
                <div className="w-full aspect-square bg-gray-700/50 rounded-lg flex items-center justify-center">
                  <p> </p>
                </div>
              )}

              {/* Decorative border */}
              <div className="absolute inset-3 rounded-lg rotate-6 pointer-events-none"></div>
            </div>
          </div>

          {/* VISIT Button */}
          {project.liveSiteUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 md:mt-10"
            >
              <a
                href={project.liveSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block w-full sm:w-auto"
              >
                <motion.button
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 20px rgba(253, 253, 53, 0.5)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto bg-[#fdfd35] text-black px-10 py-3 rounded-lg font-bold text-base sm:text-lg hover:bg-yellow-300 transition-colors"
                >
                  VISIT
                </motion.button>
              </a>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

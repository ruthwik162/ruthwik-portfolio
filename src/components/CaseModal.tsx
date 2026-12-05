"use client";

import { useEffect } from "react";
import Image from "next/image";
import { type ProjectItem } from "@/content/projects";
import { ArrowIcon } from "./ArrowIcon";

interface CaseModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function CaseModal({ project, onClose }: CaseModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (project) {
      document.body.style.overflow = "hidden";
      const w = window as unknown as { __lenis?: { stop: () => void; start: () => void } };
      w.__lenis?.stop();
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      const w = window as unknown as { __lenis?: { stop: () => void; start: () => void } };
      w.__lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex items-center justify-end font-vanga select-text"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm transition-opacity cursor-pointer"
      />

      {/* Slide-out Swiss Editorial Drawer */}
      <div className="relative w-full max-w-[780px] h-full bg-white text-black overflow-y-auto p-5 sm:p-8 md:p-10 shadow-2xl space-y-8 border-l border-black/15 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-black/15">
          <div className="flex items-center gap-2 text-[10px] md:text-[14px] tracking-[-0.02em] text-black">
            <span className="inline-block w-[0.60em] h-[0.60em] rounded-full bg-[#d92626] shrink-0" />
            <span>case study · {project.number}</span>
            <span className="text-black/40">·</span>
            <span className="text-black/65">{project.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 border border-black/20 text-[10px] md:text-[14px] tracking-[-0.02em] hover:bg-black hover:text-white transition-colors cursor-pointer"
            aria-label="Close case study"
          >
            close (esc)
          </button>
        </div>

        {/* Project Header */}
        <div className="space-y-3">
          <h2 className="text-[36px] md:text-[48px] font-semibold leading-[0.92] tracking-[-0.05em] text-black">
            {project.title}
          </h2>
          <p className="text-[14px] md:text-[20px] font-light leading-[1.1] tracking-[-0.03em] text-black/75">
            {project.subtitle}
          </p>
        </div>

        {/* Hero Image Preview */}
        <div className="relative w-full aspect-[16/10] shrink-0 overflow-hidden border border-black/15 bg-white">
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="780px"
            className="object-cover object-center"
          />
        </div>

        {/* Problem vs Solution Architecture */}
        <div className="grid grid-cols-8 gap-x-2 sm:gap-x-3 md:gap-x-4 gap-y-4">
          <div className="col-span-8 md:col-span-4 p-4 bg-[#fafafa] border border-black/10 space-y-2">
            <div className="text-[10px] md:text-[14px] font-semibold tracking-[-0.02em] text-[#d92626]">
              01 · bottleneck
            </div>
            <p className="text-[14px] md:text-[16px] font-light leading-[1.18] tracking-[-0.03em] text-black/85">
              {project.problem}
            </p>
          </div>

          <div className="col-span-8 md:col-span-4 p-4 bg-[#fafafa] border border-black/10 space-y-2">
            <div className="text-[10px] md:text-[14px] font-semibold tracking-[-0.02em] text-black">
              02 · architecture
            </div>
            <p className="text-[14px] md:text-[16px] font-light leading-[1.18] tracking-[-0.03em] text-black/85">
              {project.solution}
            </p>
          </div>
        </div>

        {/* Metrics Delivered */}
        <div className="space-y-3">
          <div className="text-[10px] md:text-[14px] font-light tracking-[-0.02em] text-black/60">
            measured impact
          </div>
          <div className="grid grid-cols-8 gap-x-2 sm:gap-x-3 gap-y-2">
            {project.metrics.map((m, idx) => (
              <div
                key={idx}
                className="col-span-8 sm:col-span-4 md:col-span-4 p-3 border border-black/10 bg-white"
              >
                <span className="text-[14px] md:text-[16px] font-semibold tracking-[-0.03em] text-black block">
                  {m}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Deliverables & Stack */}
        <div className="space-y-4 pt-4 border-t border-black/10">
          <div>
            <div className="text-[10px] md:text-[14px] font-light tracking-[-0.02em] text-black/60 mb-2">
              delivered assets
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] md:text-[14px] font-medium tracking-[-0.02em] text-black">
              {project.deliverables.map((d, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-[#fafafa] border border-black/10"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] md:text-[14px] font-light tracking-[-0.02em] text-black/60 mb-2">
              stack
            </div>
            <div className="flex flex-wrap gap-1.5 text-[10px] md:text-[14px] font-light tracking-[-0.02em] text-black">
              {project.stack.map((s, idx) => (
                <span key={idx} className="px-2.5 py-0.5 border border-black/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Live URL Link Button */}
        {project.liveUrl && (
          <div className="pt-4 border-t border-black/15 flex items-center justify-between gap-4">
            <span className="text-[10px] md:text-[14px] tracking-[-0.02em] text-black/65">
              deployed on production
            </span>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-5 py-2.5 bg-black text-white text-[14px] md:text-[16px] tracking-[-0.03em] hover:bg-[#d92626] transition-colors"
            >
              <span>visit live project</span>
              <ArrowIcon direction="up-right" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

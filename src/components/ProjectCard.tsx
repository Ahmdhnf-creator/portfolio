"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";

import { ProjectModal } from "@/components/ProjectModal";

import { fadeUp, hoverLift } from "@/lib/motion";

import type { PublishedProject } from "@/lib/repositories/project-repository";

// Project card dasar reusable (task 047 + task051 + task054). Satu
// `thumbnail`, no invented + `[...]`/kosong tidak di-render + placeholder
// + no `src="[...]"`. Kartu + modal foto kelak sama `thumbnail`; no-crop
// + rasio fleksibel. No hardcoded rendered + no extra CTA + no search.
export type ProjectCardProps = {
  project: PublishedProject;
  featuredLabel: string;
  closeLabel: string;
  // "featured" mengikuti desain section Works di home: gambar besar,
  // judul lalu kategori (tanpa badge/deskripsi). Default tidak berubah.
  variant?: "default" | "featured";
};

function hasImage(value: string | null): boolean {
  const trimmed = value?.trim() ?? "";
  return trimmed !== "" && trimmed !== "[...]";
}

export function ProjectCard({
  project,
  featuredLabel,
  closeLabel,
  variant = "default",
}: ProjectCardProps) {
  const [open, setOpen] = useState(false);
  const isFeatured = variant === "featured";

  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      whileHover={hoverLift}
      className="relative flex h-full min-w-0 flex-col overflow-hidden bg-white"
    >
      <div
        className={`relative w-full shrink-0 overflow-hidden ${
          isFeatured
            ? "aspect-[4/3] lg:aspect-[2218/1690]"
            : "aspect-[4/3] border border-zinc-200"
        }`}
      >
        {hasImage(project.thumbnail) ? (
          <Image
            src={project.thumbnail}
            alt={project.title}
            fill
            quality={75}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-contain object-center" // kartu no-crop + rasio fleksibel
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center p-4"
          >
            <span className="rounded-full border border-dashed border-zinc-300 px-3 py-1.5 text-xs font-medium text-muted">
              [...]
            </span>
          </div>
        )}
      </div>
      {isFeatured ? (
        <div className="flex flex-1 flex-col pt-4 lg:pt-[calc(113*var(--w))]">
          <h3 className="text-base font-normal text-ink md:text-lg">
            {project.title}
          </h3>
          <p className="mt-1 text-sm font-normal text-muted md:text-base">
            {project.category.name}
            {project.subCategory ? (
              <span> - {project.subCategory.name}</span>
            ) : null}
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-grid pt-4">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 text-xs font-medium tracking-wide text-muted">
              {project.category.name}
              {project.subCategory ? (
                <span> · {project.subCategory.name}</span>
              ) : null}
            </p>
            {project.featured ? (
              <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-[0.6875rem] font-medium text-white">
                {featuredLabel}
              </span>
            ) : null}
          </div>
          <h3 className="text-h3 font-medium text-ink">{project.title}</h3>
          <p className="line-clamp-3 text-sm leading-6 text-muted">
            {project.description}
          </p>
        </div>
      )}
      <button
        type="button"
        aria-label={project.title}
        onClick={() => setOpen(true)}
        className="absolute inset-0 z-10 h-full w-full cursor-pointer focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
      />
      <ProjectModal
        project={project}
        open={open}
        onClose={() => setOpen(false)}
        closeLabel={closeLabel}
      />
    </motion.article>
  );
}

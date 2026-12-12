"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import type { PublishedProject } from "@/lib/repositories/project-repository";

const PLACEHOLDER = "[...]";

function hasImage(value: string | null): boolean {
  const trimmed = value?.trim() ?? "";
  return trimmed !== "" && trimmed !== PLACEHOLDER;
}

export function ProjectModal({
  project,
  open,
  onClose,
  closeLabel,
}: {
  project: PublishedProject;
  open: boolean;
  onClose: () => void;
  closeLabel: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [imageSize, setImageSize] = useState({ width: 1600, height: 1200 });
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const category = [project.category.name, project.subCategory?.name]
    .filter(Boolean)
    .join(" · ");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[calc(100vh-2rem)] w-[min(48rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-zinc-200 bg-surface p-4 shadow-2xl backdrop:bg-black/50 sm:p-6"
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-muted">{category}</p>
            <h2 id={titleId} className="mt-1 text-h3 font-semibold text-ink">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
          >
            {closeLabel}
          </button>
        </div>

        <div className="flex max-h-[70vh] items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-3">
          {open ? (
            hasImage(project.thumbnail) ? (
              <Image
                src={project.thumbnail}
                alt={project.title}
                width={imageSize.width}
                height={imageSize.height}
                sizes="(max-width: 768px) 100vw, 800px"
                quality={75}
                onLoad={(event) => {
                  const { naturalWidth, naturalHeight } = event.currentTarget;
                  if (naturalWidth > 0 && naturalHeight > 0) {
                    setImageSize({
                      width: naturalWidth,
                      height: naturalHeight,
                    });
                  }
                }}
                className="mx-auto block h-auto max-h-[calc(70vh-1.5rem)] w-auto max-w-full object-contain"
              />
            ) : (
              <span className="p-4 text-sm text-muted">[...]</span>
            )
          ) : null}
        </div>

        <p id={descriptionId} className="text-sm leading-7 text-muted">
          {project.description}
        </p>
      </div>
    </dialog>
  );
}

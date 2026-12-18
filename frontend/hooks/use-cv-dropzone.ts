"use client";

import { useRef, useState, type DragEvent } from "react";

function carriesFiles(event: DragEvent<HTMLElement>): boolean {
  return Array.from(event.dataTransfer.types).includes("Files");
}

export function handFilesToUploadInput(
  zone: HTMLElement | null,
  files: FileList,
): boolean {
  const input = zone?.querySelector<HTMLInputElement>('input[type="file"]');
  const busy = zone?.querySelector<HTMLButtonElement>("button")?.disabled;
  if (!input || busy || files.length === 0) {
    return false;
  }
  input.files = files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

export function useCvDropzone() {
  const zone = useRef<HTMLDivElement>(null);
  const depth = useRef(0);
  const [active, setActive] = useState(false);
  const reset = () => {
    depth.current = 0;
    setActive(false);
  };
  const handlers = {
    onDragEnter: (event: DragEvent<HTMLDivElement>) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth.current += 1;
      setActive(true);
    },
    onDragOver: (event: DragEvent<HTMLDivElement>) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: () => {
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setActive(false);
    },
    onDrop: (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      reset();
      handFilesToUploadInput(zone.current, event.dataTransfer.files);
    },
  };
  return { zone, active, handlers };
}

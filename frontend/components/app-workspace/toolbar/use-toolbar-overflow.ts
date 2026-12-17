"use client";

import { useCallback, useEffect, useState } from "react";

export interface OverflowEdges {
  start: boolean;
  end: boolean;
}

const EDGE_TOLERANCE = 2;

export function overflowEdges(node: HTMLElement): OverflowEdges {
  const hidden = node.scrollWidth - node.clientWidth;
  return {
    start: node.scrollLeft > EDGE_TOLERANCE,
    end: hidden - node.scrollLeft > EDGE_TOLERANCE,
  };
}

export function useToolbarOverflow(ref: React.RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState<OverflowEdges>({
    start: false,
    end: false,
  });
  const update = useCallback(() => {
    if (!ref.current) {
      return;
    }
    const next = overflowEdges(ref.current);
    setEdges((prev) =>
      prev.start === next.start && prev.end === next.end ? prev : next,
    );
  }, [ref]);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    update();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(node);
    Array.from(node.children).forEach((child) => observer?.observe(child));
    node.addEventListener("scroll", update, { passive: true });
    return () => {
      observer?.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [ref, update]);

  return edges;
}

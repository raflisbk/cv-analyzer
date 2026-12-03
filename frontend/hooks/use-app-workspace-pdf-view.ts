"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  fitPageWidth,
  stepPage,
  stepZoom,
} from "@/components/app-workspace/pdf/pdf-view-math";

const A4_POINTS = { width: 595.5, height: 842 };

function useStageSize() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const attach = useCallback((element: HTMLDivElement | null) => {
    stageRef.current = element;
    setNode(element);
  }, []);
  useEffect(() => {
    if (!node) {
      return;
    }
    const measure = () =>
      setSize({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return { stageRef, attach, size };
}

export function useAppWorkspacePdfView() {
  const stage = useStageSize();
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pageSize, setPageSize] = useState(A4_POINTS);
  const width = Math.round(
    fitPageWidth(stage.size, pageSize.height / pageSize.width) * zoom,
  );
  return {
    ...stage,
    page,
    total,
    zoom,
    width,
    scale: width / pageSize.width,
    pageHeight: pageSize.height,
    setTotal,
    setPageSize,
    goTo: setPage,
    turn: (direction: 1 | -1) =>
      setPage((current) => stepPage(current, direction, total)),
    zoomBy: (direction: 1 | -1) =>
      setZoom((current) => stepZoom(current, direction)),
    fit: () => setZoom(1),
  };
}

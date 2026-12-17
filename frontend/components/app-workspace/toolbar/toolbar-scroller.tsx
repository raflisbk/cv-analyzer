"use client";

import { useRef, type ReactNode } from "react";
import { useToolbarOverflow } from "./use-toolbar-overflow";
import tb from "./toolbar.module.css";
import sc from "./toolbar-scroller.module.css";

export function ToolbarScroller({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const edges = useToolbarOverflow(scroller);
  return (
    <div className={sc.frame}>
      <div
        ref={scroller}
        className={`${tb.toolbar} ${sc.scroller}`}
        role="toolbar"
        aria-label={label}
      >
        {children}
      </div>
      <span
        className={sc.fade}
        data-side="start"
        data-visible={edges.start}
        aria-hidden="true"
      />
      <span
        className={sc.fade}
        data-side="end"
        data-visible={edges.end}
        aria-hidden="true"
      />
    </div>
  );
}

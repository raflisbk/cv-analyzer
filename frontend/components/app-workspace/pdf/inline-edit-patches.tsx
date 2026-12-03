"use client";

import { useWorkspaceV2Store } from "@/lib/stores/workspace-v2-store";
import type { RectPercent } from "@/components/app-workspace/ask-pathy/selection";

interface InlinePatch {
  rewrittenText: string;
  rectPercent?: RectPercent;
}

export function InlineEditPatches() {
  const cvDocument = useWorkspaceV2Store((s) => s.cvDocument);
  const viewMode = useWorkspaceV2Store((s) => s.viewMode);
  if (viewMode === "original") {
    return null;
  }
  return Object.entries(cvDocument ?? {}).map(([id, value]) => {
    const patch = value as InlinePatch;
    if (!patch.rectPercent) {
      return null;
    }
    const rect = patch.rectPercent;
    return (
      <div
        key={id}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: `${rect.left}%`,
          top: `calc(${rect.top}% - 2px)`,
          width: `calc(${rect.width}% + 4px)`,
          minHeight: `calc(${rect.height}% + 4px)`,
          zIndex: 10,
          background: "#ffffff",
          padding: "2px 4px",
          color: "#111111",
          fontSize: "11px",
          lineHeight: "1.4",
          border: "1.5px solid #f2ff00",
          borderRadius: "3px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          pointerEvents: "none",
        }}
      >
        {patch.rewrittenText}
      </div>
    );
  });
}

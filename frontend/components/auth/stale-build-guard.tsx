"use client";

import { useEffect, useState } from "react";
import { RestoreActions } from "@/components/auth/restore-actions";
import { useT } from "@/components/i18n/i18n-provider";

const RELOAD_FLAG = "stale-build-reloaded-at";
const RELOAD_COOLDOWN_MS = 30000;
const CHUNK_FAILURE = new RegExp(
  [
    "ChunkLoadError",
    "Loading (CSS )?chunk",
    "dynamically imported module",
    "Importing a module script failed",
  ].join("|"),
  "i",
);

export function isChunkFailure(event: Event): boolean {
  const target = event.target;
  if (target instanceof HTMLScriptElement) {
    return target.src.includes("/_next/static/");
  }
  const reason =
    "reason" in event ? (event as PromiseRejectionEvent).reason : event;
  const source = (reason as { error?: unknown })?.error ?? reason;
  const text = `${(source as Error)?.name ?? ""} ${(source as Error)?.message ?? ""}`;
  return CHUNK_FAILURE.test(text);
}

export function claimStaleReload(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_FLAG));
    if (last && Date.now() - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

export function StaleBuildGuard() {
  const { t } = useT();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onFailure = (event: Event) => {
      if (!isChunkFailure(event)) {
        return;
      }
      if (claimStaleReload()) {
        window.location.reload();
      } else {
        setFailed(true);
      }
    };
    window.addEventListener("error", onFailure, true);
    window.addEventListener("unhandledrejection", onFailure);
    return () => {
      window.removeEventListener("error", onFailure, true);
      window.removeEventListener("unhandledrejection", onFailure);
    };
  }, []);

  if (!failed) {
    return null;
  }
  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] flex justify-center border-t bg-background p-4 text-foreground shadow-lg">
      <RestoreActions
        message={t("auth.restore.stale")}
        onRetry={() => window.location.reload()}
        onLogin={() => window.location.assign("/")}
      />
    </div>
  );
}

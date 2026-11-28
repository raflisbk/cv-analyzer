"use client";

import { useT } from "@/components/i18n/i18n-provider";

const RELOAD_FLAG = "stale-build-reloaded-at";
const RELOAD_COOLDOWN_MS = 30000;
const CHUNK_FAILURE = [
  "ChunkLoadError",
  "Loading (CSS )?chunk",
  "dynamically imported module",
  "Importing a module script failed",
].join("|");

type Labels = { message: string; retry: string; login: string };

function installStaleBuildGuard(
  flag: string,
  cooldown: number,
  source: string,
  labels: Labels,
) {
  const pattern = new RegExp(source, "i");

  function button(text: string, onClick: () => void) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = text;
    element.style.cssText =
      "padding:8px 16px;border-radius:6px;border:1px solid #1a0b07;background:#1a0b07;color:#fff4ee;font:inherit;cursor:pointer";
    element.addEventListener("click", onClick);
    return element;
  }

  function showWayOut() {
    if (document.getElementById("stale-build-guard")) {
      return;
    }
    const box = document.createElement("div");
    box.id = "stale-build-guard";
    box.setAttribute("role", "status");
    box.style.cssText =
      "position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px;background:#fff4ee;color:#1a0b07;border-top:1px solid rgba(26,11,7,.2);font:14px system-ui,sans-serif";
    const text = document.createElement("p");
    text.textContent = labels.message;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:12px";
    row.append(
      button(labels.retry, () => location.reload()),
      button(labels.login, () => location.assign("/")),
    );
    box.append(text, row);
    document.body.append(box);
  }

  function recover() {
    try {
      const last = Number(sessionStorage.getItem(flag));
      if (!last || Date.now() - last >= cooldown) {
        sessionStorage.setItem(flag, String(Date.now()));
        location.reload();
        return;
      }
    } catch {}
    showWayOut();
  }

  const describe = (value: unknown) => {
    const error = value as { name?: string; message?: string } | undefined;
    return `${error?.name ?? ""} ${error?.message ?? ""}`;
  };

  window.addEventListener(
    "error",
    (event) => {
      const target = event.target as HTMLScriptElement | null;
      const failedScript =
        target?.tagName === "SCRIPT" && target.src.includes("/_next/static/");
      if (failedScript || pattern.test(describe(event.error))) {
        recover();
      }
    },
    true,
  );
  window.addEventListener("unhandledrejection", (event) => {
    if (pattern.test(describe(event.reason))) {
      recover();
    }
  });
}

export function StaleBuildGuard() {
  const { t } = useT();
  const labels: Labels = {
    message: t("auth.restore.stale"),
    retry: t("auth.restore.retry"),
    login: t("auth.restore.login"),
  };
  const args = [RELOAD_FLAG, RELOAD_COOLDOWN_MS, CHUNK_FAILURE, labels];
  const script = `(${installStaleBuildGuard.toString()})(...${JSON.stringify(args)})`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

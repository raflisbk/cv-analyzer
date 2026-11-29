import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isUnauthorized, refreshSession } from "@/lib/auth-refresh";
import { safeNextPath } from "@/lib/auth-next-path";

export const RESTORE_RETRY_DELAY_MS = 1000;
export const RESTORE_SLOW_AFTER_MS = 6000;

const FALLBACK_NEXT = "/app";

function sameOriginPath(candidate: string) {
  try {
    const url = new URL(candidate, window.location.origin);
    const path = `${url.pathname}${url.search}${url.hash}`;
    if (url.origin !== window.location.origin || /^\/[\\/]/.test(path)) {
      return FALLBACK_NEXT;
    }
    return path;
  } catch {
    return FALLBACK_NEXT;
  }
}

export function useAuthRestore() {
  const router = useRouter();
  const params = useSearchParams();
  const next = sameOriginPath(safeNextPath(params.get("next")));
  const login = `/?${new URLSearchParams({ login: "required", next })}`;
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const attempt = Number(params.get("attempt"));

  useEffect(() => {
    if (attempt >= 2 || next.startsWith("/session/restore")) {
      router.replace(login);
      return;
    }
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const slowTimer = setTimeout(() => setSlow(true), RESTORE_SLOW_AFTER_MS);
    const goLogin = () => {
      if (!cancelled) {
        router.replace(login);
      }
    };
    const attemptRefresh = (retriesLeft: number) => {
      refreshSession().then(
        () => {
          if (!cancelled) {
            clearTimeout(slowTimer);
            window.location.replace(next);
          }
        },
        (error) => {
          if (isUnauthorized(error) || retriesLeft === 0) {
            goLogin();
            return;
          }
          retryTimer = setTimeout(
            () => attemptRefresh(retriesLeft - 1),
            RESTORE_RETRY_DELAY_MS,
          );
        },
      );
    };
    setSlow(false);
    attemptRefresh(1);
    return () => {
      cancelled = true;
      clearTimeout(slowTimer);
      clearTimeout(retryTimer);
    };
  }, [attempt, login, next, router, run]);

  const retry = useCallback(() => setRun((value) => value + 1), []);
  const loginAgain = useCallback(() => router.replace(login), [login, router]);
  return { slow, retry, loginAgain };
}

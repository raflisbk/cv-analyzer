"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePanelRepin } from "./use-panel-repin";

const NEAR_BOTTOM_PX = 160;

function pinToBottom(element: HTMLElement) {
  element.scrollTop = element.scrollHeight;
}

function useFollowContent(
  scroll: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
  hasContent: boolean,
) {
  const pinned = useRef(true);
  useEffect(() => {
    const element = scroll.current;
    const inner = content.current;
    if (!element || !inner || typeof ResizeObserver === "undefined") {
      return;
    }
    const track = () => {
      pinned.current =
        element.scrollHeight - element.scrollTop - element.clientHeight <
        NEAR_BOTTOM_PX;
    };
    const follow = new ResizeObserver(() => {
      if (pinned.current) {
        pinToBottom(element);
      }
    });
    element.addEventListener("scroll", track, { passive: true });
    follow.observe(inner);
    return () => {
      element.removeEventListener("scroll", track);
      follow.disconnect();
    };
  }, [scroll, content, hasContent]);
}

export function useChatAutoscroll(
  signature: string,
  hasContent: boolean,
  panelOpen: boolean,
  content: RefObject<HTMLElement | null>,
  column: RefObject<HTMLElement | null>,
) {
  const ref = useRef<HTMLDivElement>(null);
  const settled = useRef(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || !hasContent) {
      return;
    }
    const gap = element.scrollHeight - element.scrollTop - element.clientHeight;
    if (!settled.current || gap < NEAR_BOTTOM_PX) {
      pinToBottom(element);
    }
    settled.current = true;
  }, [signature, hasContent]);
  useFollowContent(ref, content, hasContent);
  usePanelRepin(panelOpen, ref, column);
  return ref;
}

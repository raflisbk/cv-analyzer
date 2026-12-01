"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

const MENU_WIDTH = 264;
const EDGE = 8;

function place(kebab: HTMLElement, menu: HTMLElement) {
  const rect = kebab.getBoundingClientRect();
  const height = menu.offsetHeight;
  const below = rect.bottom + 6;
  const top =
    below + height > window.innerHeight - EDGE ? rect.top - 6 - height : below;
  const left = Math.min(
    Math.max(rect.right - MENU_WIDTH, EDGE),
    window.innerWidth - MENU_WIDTH - EDGE,
  );
  menu.style.top = `${Math.max(EDGE, top)}px`;
  menu.style.left = `${left}px`;
}

function menuItems(menu: HTMLElement | null): HTMLElement[] {
  return [
    ...(menu?.querySelectorAll<HTMLElement>(
      "[role='menuitem']:not(:disabled)",
    ) ?? []),
  ];
}

export function useCvMenu() {
  const [open, setOpen] = useState(false);
  const kebab = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) {
      kebab.current?.focus();
    }
  }, []);

  useLayoutEffect(() => {
    if (open && kebab.current && menu.current) {
      place(kebab.current, menu.current);
      menuItems(menu.current)[0]?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !kebab.current?.contains(target)) {
        close(false);
      }
    };
    const onDismiss = () => close(false);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onDismiss);
    window.addEventListener("scroll", onDismiss, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onDismiss);
      window.removeEventListener("scroll", onDismiss, true);
    };
  }, [open, close]);

  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const items = menuItems(menu.current);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const target: Record<string, number> = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    if (event.key in target) {
      event.preventDefault();
      items[target[event.key]]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      close(false);
    }
  };

  const onKebabKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
    }
  };

  return { open, setOpen, close, kebab, menu, onMenuKeyDown, onKebabKeyDown };
}

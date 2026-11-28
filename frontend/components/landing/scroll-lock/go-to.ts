import type { GoToOptions, LockContext } from "./lock-context";

let active: LockContext | null = null;

export function registerLock(context: LockContext) {
  active = context;
  return () => {
    if (active === context) {
      active = null;
    }
  };
}

export function goTo(sectionId: string, options?: GoToOptions) {
  return active?.goTo(sectionId, options) ?? false;
}

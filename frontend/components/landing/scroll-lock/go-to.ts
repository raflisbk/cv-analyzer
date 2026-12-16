import type { GoToOptions, SectionNavigator } from "./lock-context";

let active: SectionNavigator | null = null;

export function registerLock(context: SectionNavigator) {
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

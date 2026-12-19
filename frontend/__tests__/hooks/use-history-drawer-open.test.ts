import { afterEach, expect, it } from "vitest";
import { useHistoryDrawerOpen } from "@/hooks/use-app-shell-history-drawer";

afterEach(() => useHistoryDrawerOpen.getState().setOpen(false));

it("starts closed", () => {
  expect(useHistoryDrawerOpen.getState().open).toBe(false);
});

it("shares one open flag between every reader", () => {
  const seen: boolean[] = [];
  const unsubscribe = useHistoryDrawerOpen.subscribe((state) =>
    seen.push(state.open),
  );
  useHistoryDrawerOpen.getState().setOpen(true);
  useHistoryDrawerOpen.getState().setOpen(false);
  unsubscribe();
  expect(seen).toEqual([true, false]);
});

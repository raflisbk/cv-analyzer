import { expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAppWorkspaceNavigation } from "@/hooks/use-app-workspace-navigation";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/app/cvs/job-1",
  useSearchParams: () => new URLSearchParams("view=pdf&tab=fixes"),
}));

it("reads the view from the URL and keeps other params when switching", () => {
  const { result } = renderHook(() => useAppWorkspaceNavigation());
  expect(result.current.view).toBe("pdf");
  result.current.navigate("view", "report");
  expect(router.replace).toHaveBeenCalledWith(
    "/app/cvs/job-1?view=report&tab=fixes",
    { scroll: false },
  );
});

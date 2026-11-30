import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { isChatRoute } from "@/components/app-shell/chat-route";
import PathyProvider from "@/components/pathy/pathy-provider";
import { withLocale } from "../i18n/with-locale";

let pathname = "/app";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push: vi.fn() }),
}));

it.each([
  ["/app", true],
  ["/app/chat/abc", true],
  ["/app/cvs", false],
  ["/app/cvs/job1", false],
  ["/app/reports", false],
  ["/", false],
])("isChatRoute(%s) is %s", (path, expected) => {
  expect(isChatRoute(path)).toBe(expected);
});

it("renders no floating helper on any route", () => {
  for (const path of ["/app/chat/abc", "/app/cvs", "/app/reports"]) {
    pathname = path;
    const view = render(withLocale(<PathyProvider>content</PathyProvider>));
    expect(screen.queryByRole("button")).toBeNull();
    view.unmount();
  }
});

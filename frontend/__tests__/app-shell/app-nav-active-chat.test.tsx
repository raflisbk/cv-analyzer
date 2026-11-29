import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { withLocale } from "../i18n/with-locale";
import AppNav from "@/components/app-shell/app-nav";
import { writeActiveConversation } from "@/lib/active-conversation";

vi.mock("next/navigation", () => ({ usePathname: () => "/app/cvs" }));

afterEach(() => window.sessionStorage.clear());

it("points the Chat tab at the empty chat without an active conversation", () => {
  render(withLocale(<AppNav />));
  expect(screen.getByRole("link", { name: "Chat" })).toHaveAttribute(
    "href",
    "/app",
  );
});

it("points the Chat tab back at the active conversation", async () => {
  writeActiveConversation("abc");
  render(withLocale(<AppNav />));
  expect(await screen.findByRole("link", { name: "Chat" })).toHaveAttribute(
    "href",
    "/app/chat/abc",
  );
});

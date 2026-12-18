import { afterEach, expect, it } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import AppLoading from "@/app/app/loading";
import { WorkspaceLoadingLabel } from "@/components/app-workspace/workspace-loading-label";

afterEach(cleanup);

it.each([
  ["en", "Loading your workspace…"],
  ["id", "Memuat workspace kamu…"],
] as const)("translates the app loading status in %s", (locale, text) => {
  render(<AppLoading />, locale);
  expect(screen.getByRole("status")).toHaveTextContent(text);
});

it.each([
  ["en", "Loading workspace…"],
  ["id", "Memuat workspace…"],
] as const)("translates the job workspace fallback in %s", (locale, text) => {
  render(<WorkspaceLoadingLabel />, locale);
  expect(screen.getByText(text)).toBeInTheDocument();
});

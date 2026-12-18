import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import {
  FAILURE_REASON_LIMIT,
  WorkspaceFailed,
  failureReason,
} from "@/components/app-workspace/workspace-failed";
import { useUpload } from "@/hooks/use-upload";

const push = vi.fn();
const mutate = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/hooks/use-upload", () => ({ useUpload: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function show(error?: string | null, locale: "en" | "id" = "en") {
  vi.mocked(useUpload).mockReturnValue({
    mutate,
    isPending: false,
  } as unknown as ReturnType<typeof useUpload>);
  return render(<WorkspaceFailed error={error} />, locale);
}

it("shows a sad Pathy, a title and the generic line without an API error", () => {
  const view = show(null);
  expect(
    screen.getByRole("heading", { name: "This analysis didn't finish" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent(
    "We couldn't finish analysing this CV.",
  );
  expect(view.container.querySelector("img")).toHaveAttribute(
    "src",
    expect.stringContaining("sad.webp"),
  );
});

it("shows the API error message instead of the generic line", () => {
  show("OCR failed: the scan is too blurry to read.");
  expect(screen.getByRole("alert")).toHaveTextContent(
    "OCR failed: the scan is too blurry to read.",
  );
});

it("truncates a long API error message", () => {
  const reason = failureReason("x".repeat(400));
  expect(reason).toHaveLength(FAILURE_REASON_LIMIT);
  expect(reason?.endsWith("…")).toBe(true);
  expect(failureReason("   ")).toBeNull();
});

it("opens the upload picker from Try another CV", () => {
  const view = show();
  const input =
    view.container.querySelector<HTMLInputElement>('input[type="file"]')!;
  const click = vi.spyOn(input, "click");
  fireEvent.click(screen.getByRole("button", { name: "Try another CV" }));
  expect(click).toHaveBeenCalled();
});

it("links back to My CVs", () => {
  show();
  expect(screen.getByRole("link", { name: "Back to my CVs" })).toHaveAttribute(
    "href",
    "/app/cvs",
  );
});

it("translates the failed state to Indonesian", () => {
  show(undefined, "id");
  expect(
    screen.getByRole("heading", { name: "Analisisnya belum selesai" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Coba CV lain" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Kembali ke CV kamu" }),
  ).toBeInTheDocument();
});

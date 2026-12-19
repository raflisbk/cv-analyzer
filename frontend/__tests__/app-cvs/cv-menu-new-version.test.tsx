import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import CvCard from "@/components/app-cvs/cv-card";
import { ApiError, uploadFile } from "@/lib/api";
import { makeCv } from "./fixtures";
import { renderWithClient } from "./menu-harness";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  uploadFile: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

const file = new File(["x"], "v2.pdf", { type: "application/pdf" });

function chooseNewVersion(): HTMLInputElement {
  const click = vi
    .spyOn(HTMLInputElement.prototype, "click")
    .mockImplementation(() => undefined);
  renderWithClient(<CvCard cv={makeCv()} />);
  fireEvent.click(
    screen.getAllByRole("button", { name: "Menu for one.pdf" })[0],
  );
  fireEvent.click(screen.getByRole("menuitem", { name: "Upload new version" }));
  expect(click).toHaveBeenCalledTimes(1);
  const input = click.mock.contexts[0] as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
  return input;
}

describe("CV menu upload new version", () => {
  it("renders the upload new version item for a complete CV", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Menu for one.pdf" })[0],
    );
    expect(
      screen.getByRole("menuitem", { name: "Upload new version" }),
    ).toBeInTheDocument();
  });

  it("opens the file picker and uploads with the parent job id", async () => {
    vi.mocked(uploadFile).mockResolvedValue({ job_id: "next" });
    const input = chooseNewVersion();
    expect(input.type).toBe("file");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(uploadFile).toHaveBeenCalledWith(file, { parentJobId: "one" }),
    );
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/app/cvs/next?view=editor"),
    );
  });

  it("shows an error toast and stays put when the upload fails", async () => {
    vi.mocked(uploadFile).mockRejectedValue(
      new ApiError("UPLOAD_FAILED", "Upload failed"),
    );
    chooseNewVersion();
    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(uploadFile).toHaveBeenCalledWith(file, { parentJobId: "one" });
    expect(push).not.toHaveBeenCalled();
  });
});

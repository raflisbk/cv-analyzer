import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import CvsEmptyDropzone from "@/components/app-cvs/cvs-empty-dropzone";
import { useUpload } from "@/hooks/use-upload";
import { withLocale } from "../../i18n/with-locale";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/hooks/use-upload", () => ({ useUpload: vi.fn() }));

const mutate = vi.fn();
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function show(isPending = false) {
  vi.mocked(useUpload).mockReturnValue({
    mutate,
    isPending,
  } as unknown as ReturnType<typeof useUpload>);
  const view = render(withLocale(<CvsEmptyDropzone />));
  const zone = screen.getByText("Drop your CV here").closest("div")!
    .parentElement as HTMLElement;
  const input =
    view.container.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, "files", {
    configurable: true,
    writable: true,
    value: null,
  });
  return { zone, input };
}

function transfer(files: File[], types = ["Files"]) {
  return { dataTransfer: { types, files, dropEffect: "none" } };
}

const pdf = new File(["%PDF"], "cv.pdf", { type: "application/pdf" });

describe("CvsEmptyDropzone", () => {
  it("highlights while a file is dragged over and clears on leave", () => {
    const { zone } = show();
    fireEvent.dragEnter(zone, transfer([pdf]));
    expect(zone).toHaveAttribute("data-active");
    fireEvent.dragEnter(zone, transfer([pdf]));
    fireEvent.dragLeave(zone, transfer([pdf]));
    expect(zone).toHaveAttribute("data-active");
    fireEvent.dragLeave(zone, transfer([pdf]));
    expect(zone).not.toHaveAttribute("data-active");
  });

  it("ignores drags that carry no files", () => {
    const { zone } = show();
    fireEvent.dragEnter(zone, transfer([], ["text/plain"]));
    expect(zone).not.toHaveAttribute("data-active");
  });

  it("starts the upload button flow with the dropped file", () => {
    const { zone } = show();
    fireEvent.dragEnter(zone, transfer([pdf]));
    fireEvent.drop(zone, transfer([pdf]));
    expect(zone).not.toHaveAttribute("data-active");
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(mutate.mock.calls[0][0]).toEqual({ file: pdf, options: {} });
    const { onSuccess } = mutate.mock.calls[0][1];
    onSuccess({ job_id: "job-1" });
    expect(push).toHaveBeenCalledWith("/app/cvs/job-1?view=editor");
  });

  it("does not start a second upload while one is pending", () => {
    const { zone } = show(true);
    fireEvent.drop(zone, transfer([pdf]));
    expect(mutate).not.toHaveBeenCalled();
  });

  it("does nothing when the drop holds no file", () => {
    const { zone } = show();
    fireEvent.drop(zone, transfer([]));
    expect(mutate).not.toHaveBeenCalled();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import CvCard from "@/components/app-cvs/cv-card";
import { deleteCv, renameCv, restoreCv } from "@/lib/app-api/cvs-actions";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { makeCv } from "./fixtures";
import { newClient, renderWithClient } from "./menu-harness";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/lib/app-api/cvs-actions", () => ({
  renameCv: vi.fn(),
  deleteCv: vi.fn(),
  restoreCv: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function Harness({ cv }: { cv: CvSummary }) {
  const { data } = useQuery<CvSummary[]>({
    queryKey: ["app-cvs"],
    queryFn: () => [cv],
  });
  return (
    <>
      {data?.map((item) => (
        <CvCard key={item.jobId} cv={item} />
      ))}
      <output data-testid="count">{data?.length ?? 0}</output>
    </>
  );
}

function setup(cv = makeCv()) {
  const client = newClient();
  client.setQueryData(["app-cvs"], [cv]);
  const view = renderWithClient(<Harness cv={cv} />, client);
  return { client, ...view };
}

function choose(label: string) {
  fireEvent.click(screen.getAllByRole("button", { name: /^Menu for/ })[0]);
  fireEvent.click(screen.getByRole("menuitem", { name: label }));
}

const names = (client: ReturnType<typeof newClient>) =>
  client.getQueryData<CvSummary[]>(["app-cvs"])?.map((cv) => cv.fileName);

describe("rename", () => {
  it("opens an in-page dialog prefilled with the current name", () => {
    setup();
    choose("Rename");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("File name")).toHaveValue("one.pdf");
  });
  it("saves optimistically on Enter", async () => {
    vi.mocked(renameCv).mockResolvedValue(makeCv({ fileName: "new.pdf" }));
    const { client } = setup();
    choose("Rename");
    const input = screen.getByLabelText("File name");
    fireEvent.change(input, { target: { value: " new.pdf " } });
    fireEvent.submit(input.closest("form")!);
    expect(names(client)).toEqual(["new.pdf"]);
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() =>
      expect(renameCv).toHaveBeenCalledWith("one", "new.pdf"),
    );
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
  });
  it("rejects an empty name and a slash with a message", () => {
    setup();
    choose("Rename");
    const input = screen.getByLabelText("File name");
    fireEvent.change(input, { target: { value: "  " } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByRole("alert")).toHaveTextContent("cannot be empty");
    fireEvent.change(input, { target: { value: "a/b" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByRole("alert")).toHaveTextContent("without slashes");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(renameCv).not.toHaveBeenCalled();
  });
  it("cancels on Escape without saving", () => {
    setup();
    choose("Rename");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(renameCv).not.toHaveBeenCalled();
  });
  it("rolls back and reports when the server rejects", async () => {
    vi.mocked(renameCv).mockRejectedValue(new Error("422"));
    const { client } = setup();
    choose("Rename");
    const input = screen.getByLabelText("File name");
    fireEvent.change(input, { target: { value: "bad.pdf" } });
    fireEvent.submit(input.closest("form")!);
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(names(client)).toEqual(["one.pdf"]);
  });
});

describe("delete", () => {
  it("asks in an alertdialog with focus on Cancel", () => {
    setup();
    choose("Delete");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("one.pdf");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });
  it("keeps the CV when cancelled", () => {
    setup();
    choose("Delete");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    expect(deleteCv).not.toHaveBeenCalled();
  });
  it("removes optimistically, shows an undo toast and invalidates related queries", async () => {
    vi.mocked(deleteCv).mockResolvedValue({ jobId: "one", deletedAt: "now" });
    const { client } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    choose("Delete");
    fireEvent.click(screen.getByRole("button", { name: "Delete CV" }));
    expect(names(client)).toEqual([]);
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        "CV deleted",
        expect.objectContaining({
          duration: 8000,
          action: expect.objectContaining({ label: "Undo" }),
        }),
      ),
    );
    const keys = invalidate.mock.calls.map((call) => call[0]?.queryKey?.[0]);
    expect(keys).toContain("app-reports");
  });
  it("puts the CV back through restore on Undo", async () => {
    vi.mocked(deleteCv).mockResolvedValue({ jobId: "one", deletedAt: "now" });
    vi.mocked(restoreCv).mockResolvedValue(makeCv());
    const { client } = setup();
    choose("Delete");
    fireEvent.click(screen.getByRole("button", { name: "Delete CV" }));
    await waitFor(() => expect(toast).toHaveBeenCalled());
    const options = vi.mocked(toast).mock.calls[0][1] as {
      action: { onClick: () => void };
    };
    options.action.onClick();
    await waitFor(() => expect(restoreCv).toHaveBeenCalledWith("one"));
    expect(names(client)).toEqual(["one.pdf"]);
  });
  it("restores the list and reports when delete fails", async () => {
    vi.mocked(deleteCv).mockRejectedValue(new Error("500"));
    const { client } = setup();
    choose("Delete");
    fireEvent.click(screen.getByRole("button", { name: "Delete CV" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(names(client)).toEqual(["one.pdf"]);
  });
  it("reports when restore fails", async () => {
    vi.mocked(deleteCv).mockResolvedValue({ jobId: "one", deletedAt: "now" });
    vi.mocked(restoreCv).mockRejectedValue(new Error("404"));
    setup();
    choose("Delete");
    fireEvent.click(screen.getByRole("button", { name: "Delete CV" }));
    await waitFor(() => expect(toast).toHaveBeenCalled());
    const options = vi.mocked(toast).mock.calls[0][1] as {
      action: { onClick: () => void };
    };
    options.action.onClick();
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
  });
});

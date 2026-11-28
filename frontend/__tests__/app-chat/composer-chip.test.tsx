import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { withLocale } from "../i18n/with-locale";
import ChatComposer from "@/components/app-chat/chat-composer";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/app",
}));

const pdf = (name = "cv.pdf", size = 2048) =>
  new File([new Uint8Array(size)], name, { type: "application/pdf" });

function show(onAnalyze = vi.fn().mockResolvedValue(true)) {
  const onSend = vi.fn();
  const view = render(
    <QueryClientProvider client={new QueryClient()}>
      {withLocale(
        <ChatComposer
          onSend={onSend}
          busy={false}
          placeholder="Ask"
          onAnalyze={onAnalyze}
        />,
      )}
    </QueryClientProvider>,
  );
  const input = view.container.querySelector(
    "input[type=file]",
  ) as HTMLInputElement;
  const choose = (file: File) =>
    fireEvent.change(input, { target: { files: [file] } });
  return {
    onAnalyze,
    onSend,
    choose,
    field: screen.getByPlaceholderText("Ask"),
  };
}

it("shows a chip without starting the analysis", () => {
  const { onAnalyze, choose } = show();
  choose(pdf("resume.pdf"));
  expect(screen.getByText("resume.pdf")).toBeInTheDocument();
  expect(screen.getByText("2 KB")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Analyze" })).toBeEnabled();
  expect(onAnalyze).not.toHaveBeenCalled();
});

it("removing the chip returns the composer to normal", () => {
  const { choose } = show();
  choose(pdf());
  fireEvent.click(screen.getByRole("button", { name: "Remove file" }));
  expect(screen.queryByText("cv.pdf")).toBeNull();
  expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
});

it("replaces the staged file", () => {
  const { choose } = show();
  choose(pdf("first.pdf"));
  choose(pdf("second.pdf"));
  expect(screen.queryByText("first.pdf")).toBeNull();
  expect(screen.getByText("second.pdf")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Replace file" })).toBeEnabled();
});

it("rejects an unsupported file inline and keeps the previous chip", () => {
  const { choose } = show();
  choose(pdf("keep.pdf"));
  choose(new File(["x"], "pic.png", { type: "image/png" }));
  expect(screen.getByRole("alert").textContent).toMatch(/PDF and DOCX/);
  expect(screen.getByText("keep.pdf")).toBeInTheDocument();
});

it("rejects an oversized file inline", () => {
  const { choose } = show();
  choose(pdf("big.pdf", 6 * 1024 * 1024));
  expect(screen.getByRole("alert").textContent).toMatch(/over 5 MB/);
  expect(screen.queryByText("big.pdf")).toBeNull();
});

it("starts the analysis with the optional message and clears the composer", async () => {
  const { onAnalyze, onSend, choose, field } = show();
  choose(pdf());
  fireEvent.change(field, { target: { value: "  Product Designer  " } });
  fireEvent.click(screen.getByRole("button", { name: "Analyze" }));
  await waitFor(() =>
    expect(onAnalyze).toHaveBeenCalledWith(
      expect.any(File),
      "Product Designer",
    ),
  );
  expect(onSend).not.toHaveBeenCalled();
  expect(field).toHaveValue("");
  expect(screen.queryByText("cv.pdf")).toBeNull();
});

it("starts at once with an empty message on Enter", async () => {
  const { onAnalyze, choose, field } = show();
  choose(pdf());
  fireEvent.keyDown(field, { key: "Enter" });
  await waitFor(() =>
    expect(onAnalyze).toHaveBeenCalledWith(expect.any(File), ""),
  );
});

it("restores the chip and text when the upload fails", async () => {
  const { choose, field } = show(vi.fn().mockResolvedValue(false));
  choose(pdf());
  fireEvent.change(field, { target: { value: "hello" } });
  fireEvent.click(screen.getByRole("button", { name: "Analyze" }));
  await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
  expect(screen.getByText("cv.pdf")).toBeInTheDocument();
  expect(field).toHaveValue("hello");
});

it("accepts a dropped file", () => {
  show();
  const form = document.querySelector("form") as HTMLFormElement;
  fireEvent.drop(form, { dataTransfer: { files: [pdf("dropped.pdf")] } });
  expect(screen.getByText("dropped.pdf")).toBeInTheDocument();
});

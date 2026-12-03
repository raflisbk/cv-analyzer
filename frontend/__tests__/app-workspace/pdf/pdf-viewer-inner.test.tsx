import type { ReactNode } from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { render } from "../../i18n/render-with-locale";
import { beforeAll, describe, expect, it, vi } from "vitest";
import PdfViewerInner from "@/components/app-workspace/pdf/pdf-viewer-inner";
import { useWorkspaceV2Store } from "@/lib/stores/workspace-v2-store";

const requestInlineRewrite = vi.hoisted(() => vi.fn());
vi.mock("@/lib/app-api/workspace", () => ({ requestInlineRewrite }));
vi.mock("react-pdf/dist/Page/TextLayer.css", () => ({}));
vi.mock("react-pdf/dist/Page/AnnotationLayer.css", () => ({}));
vi.mock("react-pdf", () => ({
  pdfjs: { GlobalWorkerOptions: {} },
  Document: ({
    children,
    className,
    onLoadSuccess,
  }: {
    children: ReactNode;
    className: string;
    onLoadSuccess: (doc: { numPages: number }) => void;
  }) => (
    <div className={className}>
      <button type="button" onClick={() => onLoadSuccess({ numPages: 2 })}>
        load
      </button>
      {children}
    </div>
  ),
  Page: ({ pageNumber, width }: { pageNumber: number; width: number }) => (
    <div className="react-pdf__Page" data-page={pageNumber} data-width={width}>
      Led the design team
    </div>
  ),
}));

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get: () => 900,
  });
  Object.defineProperty(HTMLElement.prototype, "clientHeight", {
    configurable: true,
    get: () => 600,
  });
});

function mainPage() {
  return document.querySelector(
    '[data-width]:not([data-width="64"])',
  ) as HTMLElement;
}

function selectPageText() {
  const node = mainPage().firstChild;
  window.getSelection = vi.fn().mockReturnValue({
    isCollapsed: false,
    anchorNode: node,
    focusNode: node,
    toString: () => "Led the design team",
    getRangeAt: () => ({
      getBoundingClientRect: () =>
        DOMRect.fromRect({ x: 40, y: 80, width: 120, height: 16 }),
    }),
    removeAllRanges: vi.fn(),
  }) as unknown as typeof window.getSelection;
}

describe("PDF viewer", () => {
  it("lists page thumbnails and rings the current page", () => {
    render(<PdfViewerInner url="blob:cv" jobId="job-1" />);
    fireEvent.click(screen.getByRole("button", { name: "load" }));
    const second = screen.getByRole("button", { name: "Page 2" });
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("2 / 2")).toBeVisible();
  });

  it("asks Pathy about selected PDF text and applies the rewrite as a patch", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    useWorkspaceV2Store.setState({ cvDocument: null });
    requestInlineRewrite.mockResolvedValueOnce("Directed the design team");
    render(
      <PdfViewerInner
        url="blob:cv"
        jobId="job-1"
        source="Led the design team"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "load" }));
    selectPageText();
    fireEvent.mouseUp(mainPage());
    act(() => vi.advanceTimersByTime(200));
    fireEvent.click(screen.getByRole("button", { name: "Ask Pathy" }));
    fireEvent.change(screen.getByLabelText("Request for Pathy"), {
      target: { value: "stronger" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Rewrite" }));
    fireEvent.click(await screen.findByRole("button", { name: "Use this" }));
    const patches = Object.values(
      useWorkspaceV2Store.getState().cvDocument ?? {},
    );
    expect(patches).toEqual([
      expect.objectContaining({
        originalText: "Led the design team",
        rewrittenText: "Directed the design team",
      }),
    ]);
    vi.useRealTimers();
  });
});

import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import { expect, it, vi } from "vitest";
import "./stub-resize-observer";
import {
  WorkspacePanel,
  type WorkspacePanelProps,
  type WorkspaceTab,
} from "@/components/app-workspace/workspace-panel";
import { atsFixture } from "@/lib/app-api/fixtures/ats";
import { grammarFixture } from "@/lib/app-api/fixtures/grammar";
import { historyFixture } from "@/lib/app-api/fixtures/history";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("@/hooks/use-app-workspace-chat-messages", () => ({
  useAppWorkspaceChatMessages: () => ({
    messages: [],
    stream: { isStreaming: false, error: null },
    send: vi.fn(),
  }),
}));

function props(tab: WorkspaceTab): WorkspacePanelProps {
  return {
    jobId: "job",
    fileName: "denis-cv.pdf",
    tab,
    setTab: vi.fn(),
    scores: {
      overall: 71,
      impact: 64,
      clarity: 82,
      relevance: 75,
      completeness: 68,
    },
    fixes: [
      {
        id: "a",
        section: "Experience",
        before: "Worked on design",
        after: "Designed the checkout flow",
        explanation: "Lead with a strong verb",
        label: "vagueVerb",
        points: 3,
      },
    ],
    appliedCount: 0,
    bonus: 0,
    ats: atsFixture,
    grammar: grammarFixture,
    versions: historyFixture,
    resolvedGrammar: new Set(),
    onApply: () => true,
    onAddSkill: () => true,
    onExport: vi.fn(),
    onOpenReport: vi.fn(),
    onGrammar: async () => {},
    onShow: vi.fn(),
  };
}

function heading(name: string) {
  return screen.getByRole("heading", { level: 2, name: `${name}.` });
}

it("links the tab panel to the selected tab", () => {
  render(<WorkspacePanel {...props("ats")} />);
  const panel = screen.getByRole("tabpanel");
  expect(panel).toHaveAttribute("id", "pane-ats");
  expect(panel).toHaveAttribute("aria-labelledby", "tab-ats");
  expect(screen.getByRole("tab", { name: "ATS" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

it("renders the report with the ring, bars and footer actions", () => {
  const view = props("report");
  render(<WorkspacePanel {...view} />);
  expect(heading("Report")).toBeInTheDocument();
  expect(screen.getByText("denis-cv.pdf · analysed")).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "Overall score 71 of 100" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Solid foundation")).toBeInTheDocument();
  expect(screen.getByText("Impact")).toBeInTheDocument();
  screen.getByRole("button", { name: "Full report" }).click();
  expect(view.onOpenReport).toHaveBeenCalled();
});

it("renders the fixes list", () => {
  render(<WorkspacePanel {...props("fixes")} />);
  expect(heading("Fixes")).toBeInTheDocument();
  expect(screen.getByText("Lead with a strong verb")).toBeInTheDocument();
});

it("renders the ATS checks and the template switch", () => {
  const view = props("ats");
  render(<WorkspacePanel {...view} />);
  expect(heading("ATS")).toBeInTheDocument();
  expect(screen.getByText(atsFixture.checks[0].label)).toBeInTheDocument();
  screen
    .getByRole("button", { name: "Switch to a single-column template" })
    .click();
  expect(view.onExport).toHaveBeenCalled();
});

it("renders the job match form", () => {
  render(<WorkspacePanel {...props("match")} />);
  expect(heading("Job match")).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: "Job description" }),
  ).toBeInTheDocument();
});

it("renders the grammar notes and readability", () => {
  render(<WorkspacePanel {...props("grammar")} />);
  expect(heading("Grammar")).toBeInTheDocument();
  expect(screen.getByText("recieve")).toBeInTheDocument();
  expect(screen.getByText("Readability")).toBeInTheDocument();
});

it("renders the saved versions", () => {
  render(<WorkspacePanel {...props("history")} />);
  expect(heading("History")).toBeInTheDocument();
  expect(
    screen.getByText(`${historyFixture.length} versions saved`),
  ).toBeInTheDocument();
});

it("renders the chat with a suggested fix and the composer", () => {
  render(<WorkspacePanel {...props("chat")} />);
  expect(heading("Chat")).toBeInTheDocument();
  expect(screen.getByText("Lead with a strong verb")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
});

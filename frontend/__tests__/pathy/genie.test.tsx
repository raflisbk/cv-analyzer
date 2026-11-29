import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { withLocale } from "../i18n/with-locale";
import { stubReducedMotion } from "../i18n/reduced-motion";
import PathyGenie from "@/components/pathy/genie/pathy-genie";
import { GENIE_CLOSE_MS } from "@/hooks/use-pathy-genie";
import { useAuthStore } from "@/stores/auth-store";

const nav = vi.hoisted(() => ({ pathname: "/app", push: vi.fn() }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push }),
}));

const BUTTON = { name: "Open Pathy's help" };

function renderGenie(locale: "en" | "id" = "en") {
  return render(withLocale(<PathyGenie />, locale));
}

function openGenie() {
  fireEvent.click(screen.getByRole("button", BUTTON));
}

function panel() {
  return screen.queryByRole("dialog", { name: "Pathy's help wizard" });
}

function settleClose() {
  act(() => {
    vi.advanceTimersByTime(GENIE_CLOSE_MS + 10);
  });
}

beforeEach(() => {
  nav.pathname = "/app";
  nav.push.mockClear();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  useAuthStore.setState({ user: null });
});

describe("Pathy genie button", () => {
  it("renders a named button that is closed by default", () => {
    renderGenie();
    expect(screen.getByRole("button", BUTTON)).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(panel()).not.toBeInTheDocument();
  });
  it("is hidden while a dialog is open", async () => {
    renderGenie();
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    await act(async () => {
      document.body.append(dialog);
      await Promise.resolve();
    });
    expect(screen.queryByRole("button", BUTTON)).not.toBeInTheDocument();
    await act(async () => {
      dialog.remove();
      await Promise.resolve();
    });
    expect(screen.getByRole("button", BUTTON)).toBeInTheDocument();
  });
});

describe("Pathy genie open and close", () => {
  it("opens the wizard and toggles closed with the button", () => {
    renderGenie();
    openGenie();
    expect(panel()).toBeInTheDocument();
    expect(screen.getByText("What can I help with?")).toBeInTheDocument();
    openGenie();
    settleClose();
    expect(panel()).not.toBeInTheDocument();
  });
  it("closes with the X button", () => {
    renderGenie();
    openGenie();
    fireEvent.click(screen.getByRole("button", { name: "Close Pathy's help" }));
    settleClose();
    expect(panel()).not.toBeInTheDocument();
  });
  it("closes on Escape and returns focus to the button", () => {
    renderGenie();
    const button = screen.getByRole("button", BUTTON);
    button.focus();
    openGenie();
    fireEvent.keyDown(document, { key: "Escape" });
    settleClose();
    expect(panel()).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });
  it("closes on an outside click but not on a click inside", () => {
    renderGenie();
    openGenie();
    fireEvent.pointerDown(screen.getByText("What can I help with?"));
    expect(panel()).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    settleClose();
    expect(panel()).not.toBeInTheDocument();
  });
  it("keeps the closing panel mounted until the reverse finishes", () => {
    const { container } = renderGenie();
    openGenie();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(container.querySelector("[data-phase='closing']")).not.toBeNull();
    settleClose();
    expect(container.querySelector("[data-phase='closed']")).not.toBeNull();
  });
  it("skips smoke and closes instantly with reduced motion", () => {
    stubReducedMotion();
    const { container } = renderGenie();
    openGenie();
    expect(container.querySelector("[data-reduced='true']")).not.toBeNull();
    expect(container.querySelector("[aria-hidden='true']")).toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(panel()).not.toBeInTheDocument();
  });
  it("shows smoke when motion is allowed", () => {
    const { container } = renderGenie();
    openGenie();
    expect(container.querySelector("span[aria-hidden='true']")).not.toBeNull();
  });
  it("closes when a dialog opens while the wizard is open", async () => {
    renderGenie();
    openGenie();
    const dialog = document.createElement("div");
    dialog.setAttribute("aria-modal", "true");
    await act(async () => {
      document.body.append(dialog);
      await Promise.resolve();
    });
    dialog.remove();
    await act(async () => {
      await Promise.resolve();
    });
    settleClose();
    expect(panel()).not.toBeInTheDocument();
  });
});

describe("Pathy genie wizard", () => {
  it("greets by first name when the user is known", () => {
    useAuthStore.setState({
      user: { id: "1", email: "a@b.co", name: "Rafli Agung", picture: null },
    });
    renderGenie();
    openGenie();
    expect(screen.getByText("Hi Rafli, I'm Pathy!")).toBeInTheDocument();
  });
  it("greets without a name for anonymous users", () => {
    renderGenie();
    openGenie();
    expect(screen.getByText("Hi, I'm Pathy!")).toBeInTheDocument();
  });
  it("lists five choices with upload first when no CV exists yet", () => {
    renderGenie();
    openGenie();
    const choices = screen
      .getAllByRole("button")
      .filter((node) => node.hasAttribute("data-genie-topic"));
    expect(choices).toHaveLength(5);
    expect(choices[0]).toHaveAttribute("data-genie-topic", "upload");
    expect(choices[0]).toHaveFocus();
  });
  it("leads with why the score is low when a CV is scored", () => {
    nav.pathname = "/app/cvs/job-1";
    renderGenie();
    openGenie();
    const first = screen
      .getAllByRole("button")
      .find((node) => node.hasAttribute("data-genie-topic"));
    expect(first).toHaveAttribute("data-genie-topic", "lowScore");
  });
  it("shows the Indonesian copy", () => {
    renderGenie("id");
    fireEvent.click(screen.getByRole("button", { name: "Buka bantuan Pathy" }));
    expect(screen.getByText("Apa yang bisa aku bantu?")).toBeInTheDocument();
  });
  it("walks a topic step by step and changes pose", () => {
    const { container } = renderGenie();
    openGenie();
    fireEvent.click(screen.getByText("Upload my CV and read the score"));
    expect(screen.getByText("Step 1 of 4")).toBeInTheDocument();
    expect(container.querySelector("[data-pose='guide']")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText("Step 2 of 4")).toBeInTheDocument();
    expect(container.querySelector("[data-pose='wizard']")).not.toBeNull();
  });
  it("goes back to the choices", () => {
    renderGenie();
    openGenie();
    fireEvent.click(screen.getByText("Match my CV to a job"));
    fireEvent.click(screen.getByRole("button", { name: "Back to choices" }));
    expect(screen.getByText("What can I help with?")).toBeInTheDocument();
  });
  it("navigates to the route and closes on Take me there", () => {
    renderGenie();
    openGenie();
    fireEvent.click(
      screen.getByText("Where is my history, My CVs and Reports?"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Take me there" }));
    expect(nav.push).toHaveBeenCalledWith("/app/cvs");
    settleClose();
    expect(panel()).not.toBeInTheDocument();
  });
});

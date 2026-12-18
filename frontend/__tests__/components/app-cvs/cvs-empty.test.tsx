import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CvsEmpty from "@/components/app-cvs/cvs-empty";
import type { Locale } from "@/lib/i18n/locales";
import { withLocale } from "../../i18n/with-locale";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/use-upload", () => ({
  useUpload: () => ({ mutate: vi.fn(), isPending: false }),
}));
afterEach(cleanup);

const copy: Record<Locale, string[]> = {
  en: [
    "Your first CV starts here",
    "Drop your CV here",
    "PDF, DOC or DOCX · your CV stays yours",
    "Start here",
  ],
  id: [
    "CV pertamamu mulai di sini",
    "Taruh CV kamu di sini",
    "PDF, DOC, atau DOCX · CV kamu tetap milikmu",
    "Mulai di sini",
  ],
};

describe("CvsEmpty", () => {
  it.each(["en", "id"] as const)("renders the %s copy", (locale) => {
    render(withLocale(<CvsEmpty />, locale));
    copy[locale].forEach((text) => {
      expect(screen.getByText(text)).toBeInTheDocument();
    });
  });

  it("links to the sample report and offers one upload button", () => {
    render(withLocale(<CvsEmpty />));
    expect(
      screen.getByRole("link", { name: /View Samuel's sample report/ }),
    ).toHaveAttribute("href", "/#report");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button")).toHaveTextContent("Upload CV");
  });

  it("names Pathy and keeps the cloud icon decorative", () => {
    const { container } = render(withLocale(<CvsEmpty />, "id"));
    expect(
      screen.getByRole("img", { name: "Pathy melambaikan tangan" }),
    ).toBeInTheDocument();
    const cloud = container.querySelector('img[src*="cloud-upload"]');
    expect(cloud).toHaveAttribute("alt", "");
  });

  it("draws the orbit behind Pathy as a hidden decoration", () => {
    const { container } = render(withLocale(<CvsEmpty />));
    const orbit = container.querySelector("figure svg");
    expect(orbit).toHaveAttribute("aria-hidden", "true");
    expect(orbit?.nextElementSibling).toHaveAttribute("alt", "Pathy waving");
  });

  it.each(["en", "id"] as const)(
    "shows Pathy without the %s score chip or handwritten note",
    (locale) => {
      const { container } = render(withLocale(<CvsEmpty />, locale));
      expect(container.querySelector("figcaption")).toBeNull();
      expect(container.querySelector('img[src*="report.webp"]')).toBeNull();
      expect(
        screen.queryByText(/Score in a few minutes|Skor keluar/),
      ).not.toBeInTheDocument();
      expect(screen.queryByText("Hi, I'm Pathy!")).not.toBeInTheDocument();
    },
  );
});

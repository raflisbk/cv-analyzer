import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/translate";
import { readSource } from "../theme/css-blocks";

describe("app.cvs dictionary", () => {
  it("has the same keys in English and Indonesian", () => {
    const en = Object.keys(getDictionary("en").app.cvs).sort();
    const id = Object.keys(getDictionary("id").app.cvs).sort();
    expect(id).toEqual(en);
  });
  it("keeps the same placeholders per key", () => {
    const en: Record<string, string> = getDictionary("en").app.cvs;
    const id: Record<string, string> = getDictionary("id").app.cvs;
    const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    Object.keys(en).forEach((key) => {
      expect(holes(id[key])).toEqual(holes(en[key]));
    });
  });
  it.each(["en", "id"] as const)(
    "names every upload type the picker accepts in the %s empty copy",
    (locale) => {
      const button = readSource("components/app-shell/upload-cv-button.tsx");
      const accept = button.match(/accept="([^"]+)"/)?.[1] ?? "";
      const types = accept
        .split(",")
        .filter((entry) => entry.startsWith("."))
        .map((entry) => entry.slice(1).toUpperCase());
      const copy = getDictionary(locale).app.cvs;
      for (const type of types) {
        expect(copy.emptyBody).toMatch(new RegExp(`\\b${type}\\b`));
        expect(copy.emptyDropHint).toMatch(new RegExp(`\\b${type}\\b`));
      }
    },
  );
});

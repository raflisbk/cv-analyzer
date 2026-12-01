import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/translate";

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
});

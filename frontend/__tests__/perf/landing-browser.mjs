import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

export const SECTION_IDS = [
  "hero",
  "products",
  "report",
  "features",
  "how",
  "inside",
  "faq",
  "start",
  "footer",
];

export async function openLanding(options = {}) {
  const {
    width = 1440,
    height = 900,
    url = process.env.LANDING_URL || "http://localhost:3119/",
    context: contextOptions = {},
    seen = true,
  } = options;
  const browser = await chromium.launch({
    executablePath:
      "/home/subek/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome",
    args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const context = await browser.newContext({
    viewport: { width, height },
    ...contextOptions,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  if (seen) {
    await page.addInitScript(() =>
      sessionStorage.setItem("pathkr-intro-seen", "1"),
    );
  }
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(seen ? 2500 : 7000);
  return { browser, context, page, errors };
}

export const activeSectionId = (page) =>
  page.evaluate((ids) => {
    const center = window.innerHeight / 2;
    return (
      ids.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= center && rect.bottom > center;
      }) ?? null
    );
  }, SECTION_IDS);

export const scrollY = (page) => page.evaluate(() => window.scrollY);

export const sectionTop = (page, id) =>
  page.evaluate((target) => {
    const el = document.getElementById(target);
    const spacer = el?.closest(".pin-spacer") ?? el;
    return spacer ? Math.round(spacer.getBoundingClientRect().top) : null;
  }, id);

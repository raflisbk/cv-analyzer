import {
  SECTION_IDS,
  activeSectionId,
  openLanding,
} from "./landing-browser.mjs";

const WHEEL_STEP = 100;
const WHEEL_GAP_MS = 16;
const HELD_WAIT_MS = 120;
const MAX_STEPS = 2500;
const LONG_FRAME_MS = 60;
const STOP_AT = "how";

const installProbes = () => {
  window.__loaf = [];
  window.__tasks = [];
  window.__t0 = performance.now();
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__loaf.push({
        at: Math.round(entry.startTime - window.__t0),
        duration: Math.round(entry.duration),
        scripts: entry.scripts.map((script) => ({
          file: script.sourceURL.split("/").pop(),
          invoker: script.invoker.split("/").pop(),
          duration: Math.round(script.duration),
        })),
      });
    }
  }).observe({ type: "long-animation-frame", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__tasks.push({
        at: Math.round(entry.startTime - window.__t0),
        duration: Math.round(entry.duration),
      });
    }
  }).observe({ type: "longtask", buffered: true });
};

const { browser, page, errors } = await openLanding({
  url: process.env.LANDING_URL || "http://localhost:3121/",
});
await page.evaluate(installProbes);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(500);
const entered = [];
let section = "hero";
for (let step = 0; step < MAX_STEPS && section !== STOP_AT; step++) {
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, WHEEL_STEP);
  await page.waitForTimeout(WHEEL_GAP_MS);
  if ((await page.evaluate(() => window.scrollY)) === before) {
    await page.waitForTimeout(HELD_WAIT_MS);
  }
  const current = (await activeSectionId(page)) ?? section;
  if (current !== section) {
    section = current;
    const at = await page.evaluate(() =>
      Math.round(performance.now() - window.__t0),
    );
    entered.push({ section, at });
  }
}
const frames = await page.evaluate(
  (limit) => window.__loaf.filter((frame) => frame.duration > limit),
  LONG_FRAME_MS,
);
const tasks = await page.evaluate(() => window.__tasks);
const chunks = await page.evaluate(() =>
  performance
    .getEntriesByType("resource")
    .filter((entry) => entry.name.includes("/chunks/"))
    .map((entry) => ({
      file: entry.name.split("/").pop(),
      start: Math.round(entry.startTime - window.__t0),
      download: Math.round(entry.duration),
    }))
    .filter((entry) => entry.start > 0),
);
const longest = (items, id) => {
  const bounds = entered.findIndex((item) => item.section === id);
  if (bounds < 0) return null;
  const from = entered[bounds].at;
  const to = entered[bounds + 1]?.at ?? Infinity;
  const inside = items.filter((item) => item.at >= from && item.at < to);
  return Math.max(0, ...inside.map((item) => item.duration));
};
const bySection = (items) =>
  Object.fromEntries(SECTION_IDS.map((id) => [id, longest(items, id)]));
console.log(
  JSON.stringify(
    {
      entered,
      longestScriptFrameBySection: bySection(frames),
      longestTaskBySection: bySection(tasks),
      tasksOver100: tasks.filter((task) => task.duration > 100),
      frames,
      chunks,
      errors,
    },
    null,
    1,
  ),
);
await browser.close();
process.exit(0);

import {
  SECTION_IDS,
  activeSectionId,
  openLanding,
} from "./landing-browser.mjs";

const WHEEL_STEP = 100;
const WHEEL_GAP_MS = 16;
const MAX_STEPS = 2500;
const HELD_WAIT_MS = 120;
const METRICS = ["ScriptDuration", "TaskDuration", "LayoutDuration"];

const installProbes = () => {
  window.__probe = { frames: [], longTasks: [], active: "hero" };
  let last = performance.now();
  const tick = (now) => {
    window.__probe.frames.push([window.__probe.active, now - last]);
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__probe.longTasks.push([window.__probe.active, entry.duration]);
    }
  }).observe({ type: "longtask", buffered: true });
};

const percentile = (values, p) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
};

const summarize = (probe, cpu) =>
  Object.fromEntries(
    SECTION_IDS.map((id) => {
      const deltas = probe.frames.filter(([s]) => s === id).map(([, d]) => d);
      const longs = probe.longTasks.filter(([s]) => s === id);
      return [
        id,
        {
          frames: deltas.length,
          p50: +percentile(deltas, 0.5).toFixed(1),
          p95: +percentile(deltas, 0.95).toFixed(1),
          max: +Math.max(0, ...deltas).toFixed(1),
          over50: deltas.filter((d) => d > 50).length,
          longTasks: longs.length,
          scriptMs: Math.round((cpu[id]?.ScriptDuration ?? 0) * 1000),
          layoutMs: Math.round((cpu[id]?.LayoutDuration ?? 0) * 1000),
        },
      ];
    }),
  );

const readMetrics = async (cdp) => {
  const { metrics } = await cdp.send("Performance.getMetrics");
  return Object.fromEntries(
    metrics
      .filter((m) => METRICS.includes(m.name))
      .map((m) => [m.name, m.value]),
  );
};

const { browser, context, page, errors } = await openLanding({
  context: {},
});
const cdp = await context.newCDPSession(page);
await cdp.send("Performance.enable");
await page.evaluate(installProbes);
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(500);
await page.evaluate(() => {
  window.__probe.frames.length = 0;
  window.__probe.longTasks.length = 0;
});
const cpu = {};
let previous = await readMetrics(cdp);
let steps = 0;
let atEnd = false;
while (steps++ < MAX_STEPS && !atEnd) {
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, WHEEL_STEP);
  await page.waitForTimeout(WHEEL_GAP_MS);
  const after = await page.evaluate(() => window.scrollY);
  if (after === before) await page.waitForTimeout(HELD_WAIT_MS);
  const id = (await activeSectionId(page)) ?? "hero";
  await page.evaluate((s) => (window.__probe.active = s), id);
  const now = await readMetrics(cdp);
  cpu[id] ??= {};
  for (const key of METRICS) {
    cpu[id][key] = (cpu[id][key] ?? 0) + (now[key] - previous[key]);
  }
  previous = now;
  atEnd = await page.evaluate(
    () =>
      window.scrollY >= document.documentElement.scrollHeight - innerHeight - 2,
  );
}
const probe = await page.evaluate(() => window.__probe);
console.log(
  JSON.stringify({ steps, rows: summarize(probe, cpu), errors }, null, 2),
);
await browser.close();
process.exit(0);

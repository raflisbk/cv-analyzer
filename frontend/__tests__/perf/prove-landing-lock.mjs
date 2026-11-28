import { mkdirSync } from "node:fs";
import {
  SECTION_IDS,
  activeSectionId,
  openLanding,
  scrollY,
  sectionTop,
} from "./landing-browser.mjs";

const OUT = process.env.PROOF_DIR || "./landing-lock-proof";
const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} ${name} ${detail ?? ""}`);
};

const settle = async (page) => {
  let last = -1;
  let stable = 0;
  for (let polls = 0; polls < 100 && stable < 5; polls++) {
    await page.waitForTimeout(250);
    const now = await scrollY(page);
    stable = now === last ? stable + 1 : 0;
    last = now;
  }
};

const jumpTo = async (page, id) => {
  const top = await page.evaluate((target) => {
    const el = document.getElementById(target);
    const frame = el.closest(".pin-spacer") ?? el;
    return Math.round(frame.getBoundingClientRect().top + scrollY);
  }, id);
  await page.evaluate((y) => window.scrollTo(0, y), top);
  await page.waitForTimeout(400);
  return top;
};

const landed = async (page, id) => {
  const top = await sectionTop(page, id);
  const atEnd = await page.evaluate(
    () => scrollY >= document.documentElement.scrollHeight - innerHeight - 1,
  );
  return top === 0 || (id === "footer" && atEnd);
};

const desktop = async () => {
  mkdirSync(OUT, { recursive: true });
  const { browser, page, errors } = await openLanding();
  await jumpTo(page, "products");
  const start = await scrollY(page);

  await page.mouse.wheel(0, 30);
  await settle(page);
  check("wheel below threshold springs back", (await scrollY(page)) === start);

  await page.mouse.wheel(0, 100);
  await settle(page);
  check(
    "one deliberate wheel lands exactly on the next section top",
    (await sectionTop(page, "report")) === 0,
    `report top ${await sectionTop(page, "report")}`,
  );

  await jumpTo(page, "inside");
  for (let tick = 0; tick < 25; tick++) {
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(40);
  }
  await settle(page);
  check(
    "a long flick never skips a section",
    (await sectionTop(page, "faq")) === 0 &&
      (await activeSectionId(page)) === "faq",
    `faq top ${await sectionTop(page, "faq")}, active ${await activeSectionId(page)}`,
  );

  await jumpTo(page, "faq");
  await page.keyboard.press("PageDown");
  await settle(page);
  check(
    "keyboard Page Down moves exactly one section",
    (await sectionTop(page, "start")) === 0,
    `start top ${await sectionTop(page, "start")}`,
  );

  await jumpTo(page, "hero");
  await page.click('a[href="#products"]');
  await settle(page);
  check(
    "anchor click lands on the section",
    (await sectionTop(page, "products")) === 0,
    `products top ${await sectionTop(page, "products")}`,
  );
  check("anchor click updates the hash", page.url().endsWith("#products"));

  await page.goBack();
  await settle(page);
  check(
    "back button returns without a crash",
    (await scrollY(page)) >= 0,
    `scrollY ${await scrollY(page)}`,
  );

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/desktop-hero.png` });
  check("section hero rests at the top", (await scrollY(page)) === 0);
  for (const id of SECTION_IDS.slice(1)) {
    let guard = 0;
    while (!(await landed(page, id)) && guard++ < 60) {
      await page.keyboard.press("PageDown");
      await settle(page);
    }
    check(
      `section ${id} lands exactly at the top`,
      await landed(page, id),
      `top ${await sectionTop(page, id)} after ${guard} presses`,
    );
    await page.screenshot({ path: `${OUT}/desktop-${id}.png` });
  }
  check("console is clean", errors.length === 0, errors.join(" | "));
  await browser.close();
};

const reduced = async () => {
  const { browser, page, errors } = await openLanding({
    context: { reducedMotion: "reduce" },
  });
  await jumpTo(page, "products");
  const start = await scrollY(page);
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(600);
  const moved = (await scrollY(page)) - start;
  check(
    "reduced motion keeps native wheel scrolling",
    moved > 0 && moved <= 120,
    `moved ${moved}px`,
  );
  check(
    "reduced motion console is clean",
    errors.length === 0,
    errors.join(" | "),
  );
  await browser.close();
};

const phone = async () => {
  const { browser, page, errors } = await openLanding({
    width: 390,
    height: 844,
    context: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  });
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(800);
  const y = await scrollY(page);
  check("phone keeps native scrolling", y > 0 && y <= 120, `scrollY ${y}`);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  check("phone has no horizontal overflow", !overflow);
  await page.screenshot({ path: `${OUT}/phone-top.png` });
  check("phone console is clean", errors.length === 0, errors.join(" | "));
  await browser.close();
};

await desktop();
await reduced();
await phone();
const failed = results.filter((r) => !r.pass).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);

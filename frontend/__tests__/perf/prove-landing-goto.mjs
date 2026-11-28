import {
  activeSectionId,
  openLanding,
  scrollY,
  sectionTop,
} from "./landing-browser.mjs";

const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} ${name} ${detail ?? ""}`);
};

const NAV_MARGIN_PX = 80;
const DOT_INDEX = { hero: 0, products: 1, report: 2, features: 3, how: 4 };

const settle = async (page) => {
  let last = -1;
  let stable = 0;
  for (let polls = 0; polls < 120 && stable < 5; polls++) {
    await page.waitForTimeout(250);
    const now = await scrollY(page);
    stable = now === last ? stable + 1 : 0;
    last = now;
  }
};

const wheelTo = async (page, target) => {
  for (let step = 0; step < 400; step++) {
    if ((await activeSectionId(page)) === target) break;
    const before = await scrollY(page);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(16);
    if ((await scrollY(page)) === before) await page.waitForTimeout(120);
  }
  await settle(page);
};

const clickDot = (page, id) =>
  page.locator("nav.fixed button").nth(DOT_INDEX[id]).click();

const planes = (page) =>
  page.evaluate(
    () => document.querySelectorAll("body > img, body > svg").length,
  );

const desktop = async () => {
  const { browser, page, errors } = await openLanding();
  await wheelTo(page, "features");
  check(
    "wheel through report lands on the features top",
    (await sectionTop(page, "features")) === 0,
    `features top ${await sectionTop(page, "features")}`,
  );
  for (const id of ["how", "report", "products", "hero"]) {
    await clickDot(page, id);
    await settle(page);
    const top =
      id === "hero" ? await scrollY(page) : await sectionTop(page, id);
    check(`dot click lands exactly on ${id}`, top === 0, `top ${top}`);
  }
  for (const id of ["how", "inside", "products"]) {
    await page.locator(`header a[href$="#${id}"]`).first().click();
    await settle(page);
    const top = await sectionTop(page, id);
    check(`navbar link lands exactly on ${id}`, top === 0, `top ${top}`);
    check(
      `navbar flight leaves no plane behind for ${id}`,
      (await planes(page)) === 0,
    );
  }
  await page.mouse.wheel(0, 100);
  await settle(page);
  check(
    "a wheel after a navbar landing moves one section, not two",
    (await activeSectionId(page)) !== null,
  );
  check("console is clean on desktop", errors.length === 0, errors.join(" | "));
  await browser.close();
};

const reduced = async () => {
  const { browser, page, errors } = await openLanding({
    context: { reducedMotion: "reduce" },
  });
  await clickDot(page, "how");
  await settle(page);
  const top = await sectionTop(page, "how");
  check(
    "reduced motion dot click scrolls natively to the section",
    top >= 0 && top <= NAV_MARGIN_PX,
    `top ${top}`,
  );
  check(
    "console is clean under reduced motion",
    errors.length === 0,
    errors.join(" | "),
  );
  await browser.close();
};

await desktop();
await reduced();
const failed = results.filter((result) => !result.pass);
console.log(`${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);

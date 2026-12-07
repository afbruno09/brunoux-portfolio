import { test, expect, type Page } from "@playwright/test";

const onDesktop = (name: string) => test.skip(test.info().project.name !== "desktop", `${name}: desktop only`);

test("home has the home body class", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveClass(/home/);
});

test("other pages are untouched", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("body")).not.toHaveClass(/home/);
  await expect(page.locator(".orb")).toHaveCount(0);
});

/** Open the home and wait until scripts have pinned and measured everything. */
const open = async (page: Page, path = "/") => {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(600);
};
/** Page-coordinate top of an element (pin spacers included). */
const topOf = (page: Page, sel: string) =>
  page.evaluate((s) => document.querySelector(s)!.getBoundingClientRect().top + scrollY, sel);
const jump = async (page: Page, y: number, settle = 1500) => {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(settle);
};
/** Average ms per animation frame over 10 frames (-1 if frames stall for 8s). */
const frameMs = (page: Page) =>
  page.evaluate(() => new Promise<number>((r) => {
    const t = performance.now(); let n = 0;
    const tick = () => (++n === 10 ? r((performance.now() - t) / 10) : requestAnimationFrame(tick));
    requestAnimationFrame(tick); setTimeout(() => r(-1), 8000);
  }));
/** Uniform scale of an element's computed transform (1 when none). */
const scaleOf = (page: Page, sel: string) =>
  page.evaluate((s) => {
    const t = getComputedStyle(document.querySelector(s)!).transform;
    if (!t || t === "none") return 1;
    const m = new DOMMatrixReadOnly(t);
    return Math.hypot(m.a, m.b);
  }, sel);

test.describe("orb and hero", () => {
  test("exactly one orb", async ({ page }) => {
    await open(page);
    await expect(page.locator(".orb")).toHaveCount(1);
  });

  test("hero lines never overlap", async ({ page }) => {
    onDesktop("hero pin");
    await open(page);
    for (const y of [300, 600, 900, 1200, 1500]) {
      await jump(page, y, 1200);
      const visible = await page.evaluate(() =>
        [...document.querySelectorAll(".line")].filter((line) => {
          const a = line.getBoundingClientRect();
          const b = line.firstElementChild!.getBoundingClientRect();
          return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5;
        }).length,
      );
      expect(visible, `visible lines at scrollY ${y}`).toBeLessThanOrEqual(1);
    }
  });

  test("page is light at work", async ({ page }) => {
    onDesktop("light turn");
    await open(page);
    const work = await topOf(page, "#work");
    await jump(page, work - 0.1 * 900);
    const r = await page.evaluate(() => {
      const el = document.querySelector("#orbLight")!;
      const b = el.getBoundingClientRect();
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const far = Math.max(...[[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
      return { opacity: getComputedStyle(el).opacity, solid: 0.35 * (b.width / 2), far };
    });
    expect(r.opacity).toBe("1");
    expect(r.solid).toBeGreaterThanOrEqual(r.far);
  });

  test("orb rests while the page is light", async ({ page }) => {
    onDesktop("orb rest");
    await open(page);
    await jump(page, (await topOf(page, "#work")) + 600);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".orb-wrap")!).visibility)).toBe("hidden");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(247, 247, 242)");
    const ms = await frameMs(page);
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThan(50);
  });

  test("fast-jump keeps states consistent", async ({ page }) => {
    onDesktop("orb bookend");
    await open(page);
    const ct = await topOf(page, "#contact");
    await jump(page, ct);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector("#orbLight")!).opacity)).toBe("0");
    expect(await scaleOf(page, "#orbGrow")).toBeCloseTo(0.8, 1);
    await jump(page, 0);
    expect(await scaleOf(page, "#orbGrow")).toBeCloseTo(1, 1);
    expect(await scaleOf(page, "#orb")).toBeCloseTo(1, 1);
  });
});

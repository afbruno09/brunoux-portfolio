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

  test("orb keeps resting below the gallery", async ({ page }) => {
    onDesktop("orb rest past pins");
    await open(page);
    for (const sel of [".ask", "#research", "#statement"]) {
      await jump(page, (await topOf(page, sel)) + 100, 800);
      await expect(page.locator("body"), sel).toHaveClass(/orb-rest/);
    }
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

/** The pinned gallery's ScrollTrigger: start, end and the track's travel distance. */
const galleryPin = (page: Page) =>
  page.evaluate(() => {
    const t = (window as any).ScrollTrigger.getAll().find((s: any) => s.pin && s.trigger?.id === "hpin");
    const track = document.querySelector<HTMLElement>("#htrack")!;
    return { start: t.start as number, end: t.end as number, travel: track.scrollWidth - innerWidth };
  });

test.describe("work gallery", () => {
  test("cards link to cases", async ({ page }) => {
    await open(page);
    await expect(page.locator(".hcard").first()).toHaveAttribute("href", /\/work\/world-bank$/);
    await expect(page.locator(".hcard:not(.hmore)")).toHaveCount(4);
    await expect(page.locator(".hmore .hmore-n")).toHaveText("+5");
  });

  test("gallery pins and counts", async ({ page }) => {
    onDesktop("gallery pin");
    await open(page);
    const g = await galleryPin(page);
    await jump(page, g.start + 0.35 * (g.end - g.start));
    await expect(page.locator("#hNow")).toHaveText("02");
    const s = await page.evaluate(() => {
      const cx = innerWidth / 2;
      const card = [...document.querySelectorAll<HTMLElement>(".hcard")].sort((a, b) => {
        const d = (e: HTMLElement) => Math.abs(e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2 - cx);
        return d(a) - d(b);
      })[0];
      const m = new DOMMatrixReadOnly(getComputedStyle(card).transform);
      return Math.hypot(m.a, m.b, m.c);
    });
    expect(s).toBeGreaterThan(0.97);
    expect(s).toBeLessThanOrEqual(1.001);
  });

  test("gallery state after jump", async ({ page }) => {
    onDesktop("gallery jump");
    await open(page);
    await jump(page, await topOf(page, "#contact"));
    const g = await galleryPin(page);
    await jump(page, g.start);
    await expect(page.locator("#hNow")).toHaveText("01");
  });

  test("resize recalculates gallery", async ({ page }) => {
    onDesktop("gallery resize");
    await open(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(1200);
    const g = await galleryPin(page);
    expect(Math.abs(g.end - g.start - g.travel)).toBeLessThanOrEqual(2);
  });

  test("more card opens the full list", async ({ page }) => {
    await open(page);
    await page.locator(".hmore").click();
    await expect(page.locator("#more-projects")).toHaveAttribute("aria-hidden", "false");
    await expect(page.locator("#more-projects a")).toHaveCount(5);
  });
});

const SUGGESTIONS = [
  "Which project best shows UX strategy?",
  "Does Bruno have experience with complex products?",
  "Why hire Bruno?",
  "Show me a case with impact",
];

test.describe("ask banner", () => {
  test("ask banner links to chat", async ({ page }) => {
    await open(page);
    await expect(page.locator(".ask-card")).toHaveAttribute("href", "/chat");
  });

  test("ask banner types real suggestions", async ({ page }) => {
    test.skip(test.info().project.name === "reduced", "no typing loop with reduced motion");
    await open(page);
    await page.locator(".ask").scrollIntoViewIfNeeded();
    await page.waitForTimeout(3000);
    const typed = (await page.locator("#askQ").textContent())!.trim();
    expect(typed.length).toBeGreaterThan(0);
    expect(SUGGESTIONS.some((s) => s.startsWith(typed)), `"${typed}" is a prefix of a suggestion`).toBe(true);
  });

  test("chat page suggestions unchanged", async ({ page }) => {
    await page.goto("/chat");
    const en = await page.locator("[data-chat-suggestion-en]").evaluateAll((els) => els.map((e) => e.getAttribute("data-chat-suggestion-en")));
    expect(en).toEqual(SUGGESTIONS);
  });
});

test.describe("research", () => {
  test("research links", async ({ page }) => {
    await open(page);
    const hrefs = await page.locator("#research a.r-row").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    expect(hrefs).toEqual(["https://doi.org/10.5281/zenodo.21114139", "https://www.youtube.com/live/mTJJ1JZS2wg?t=22111"]);
    await expect(page.locator("#research a.r-row").first()).toHaveAttribute("target", "_blank");
  });

  test("research shows the dissertation", async ({ page }) => {
    await open(page);
    const feature = page.locator("#research .r-feature");
    await expect(feature).toContainText("A semiótica do design de interfaces persuasivas: uma perspectiva peirceana");
    await expect(feature).toContainText("Winfried Nöth");
    await expect(feature).toContainText("CNPq");
  });

  test("nav has research", async ({ page }) => {
    await open(page);
    const labels = (await page.locator(".desktop-nav li").allTextContents()).map((t) => t.trim());
    const i = labels.indexOf("Research");
    expect(i).toBeGreaterThan(0);
    expect(labels[i - 1]).toBe("Projects");
    expect(labels[i + 1]).toBe("About");
  });
});

test.describe("about and timeline", () => {
  test("about words fill", async ({ page }) => {
    await open(page);
    const st = await topOf(page, "#statement");
    const h = await page.evaluate(() => document.querySelector("#statement")!.getBoundingClientRect().height);
    await jump(page, st + h - 0.45 * (page.viewportSize()!.height) + 40);
    const ops = await page.locator(".about .w").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(ops.length).toBeGreaterThan(10);
    expect(ops.every((o) => o === "1")).toBe(true);
  });

  test("timeline rows light up", async ({ page }) => {
    await open(page);
    await jump(page, (await topOf(page, "#tl")) + 600);
    const rows = page.locator("#tl > .row");
    await expect(rows).toHaveCount(3);
    for (const cls of await rows.evaluateAll((els) => els.map((e) => e.className))) expect(cls).toContain("on");
  });

  test("toggles refresh triggers", async ({ page }) => {
    onDesktop("trigger refresh");
    await open(page);
    const contactStart = () => page.evaluate(() =>
      (window as any).ScrollTrigger.getAll().find((t: any) => t.trigger?.id === "contact").start as number);
    const before = await contactStart();
    await page.locator("#timeline-toggle").click();
    await page.waitForTimeout(1000);
    const grow = await page.evaluate(() => document.querySelector("#timeline-extra")!.getBoundingClientRect().height);
    expect(grow).toBeGreaterThan(50);
    expect(Math.abs((await contactStart()) - before - grow)).toBeLessThanOrEqual(4);
  });
});

test.describe("ending, nav and fallbacks", () => {
  test("modals open and close", async ({ page }) => {
    onDesktop("modals");
    await open(page);
    await page.locator("#contact [data-open-contact]").click();
    await expect(page.locator("#contact-modal")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#contact-modal")).toBeHidden();
    await jump(page, 0, 600);
    await page.locator(".desktop-nav [data-open-resume]").click();
    await expect(page.locator("#resume-modal")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#resume-modal")).toBeHidden();
  });

  test("glass nav", async ({ page }) => {
    onDesktop("glass nav");
    await open(page);
    await expect(page.locator(".site-header")).not.toHaveClass(/glass/);
    await jump(page, (await topOf(page, "#research")) + 100, 800);
    await expect(page.locator(".site-header")).toHaveClass(/glass/);
    await expect(page.locator(".site-header #progress")).toHaveCount(1);
  });

  test("together descender", async ({ page }) => {
    await open(page);
    const pb = await page.locator(".contact .grad").evaluate((e) => parseFloat(getComputedStyle(e).paddingBottom));
    expect(pb).toBeGreaterThan(0);
  });

  test("reduced motion shows everything statically", async ({ page }) => {
    test.skip(test.info().project.name !== "reduced", "reduced-motion project only");
    await open(page);
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    for (const line of await page.locator(".line").all()) await expect(line).toBeVisible();
    const ops = await page.locator(".about .w").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
    expect(ops.every((o) => o === "1")).toBe(true);
    // the hero stays dark behind its light text; the rest of the page is light
    const heroBg = await page.locator("#stage").evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(heroBg).toBe("rgb(0, 0, 0)");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(247, 247, 242)");
    // the one orb still shows, still, inside the dark hero
    await expect(page.locator("#stage .orb")).toBeVisible();
  });

  test("mobile gallery swipes", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "mobile project only");
    await open(page);
    expect(await page.locator("#htrack").evaluate((e) => getComputedStyle(e).overflowX)).toBe("auto");
    expect(await page.evaluate(() => (window as any).ScrollTrigger.getAll().some((t: any) => t.pin && t.trigger?.id === "hpin"))).toBe(false);
    await expect(page.locator("#pill")).toBeHidden();
  });
});

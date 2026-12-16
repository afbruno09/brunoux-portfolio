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

/** Put the mouse over the middle of the gallery row and wheel by dy, n times. */
const wheelOverGallery = async (page: Page, dy: number, n = 1) => {
  const box = (await page.locator("#htrack").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < n; i++) { await page.mouse.wheel(0, dy); await page.waitForTimeout(120); }
  await page.waitForTimeout(900);
};
const trackScroll = (page: Page) => page.evaluate(() => {
  const t = document.querySelector<HTMLElement>("#htrack")!;
  return { left: t.scrollLeft, max: t.scrollWidth - t.clientWidth, y: scrollY };
});
/** Scroll the page so the gallery row sits in the middle of the screen. */
const toGallery = async (page: Page) => {
  const top = await topOf(page, "#htrack");
  const h = await page.evaluate(() => document.querySelector("#htrack")!.getBoundingClientRect().height);
  await jump(page, top + h / 2 - page.viewportSize()!.height / 2, 1200);
};

test.describe("work gallery", () => {
  test("cards link to cases", async ({ page }) => {
    await open(page);
    await expect(page.locator(".hcard").first()).toHaveAttribute("href", /\/work\/world-bank$/);
    await expect(page.locator(".hcard:not(.hmore)")).toHaveCount(4);
    await expect(page.locator(".hmore .hmore-n")).toHaveText("+5");
  });

  test("gallery never holds the page", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => (window as any).ScrollTrigger.getAll().some((t: any) => t.pin && t.trigger?.id === "hpin"))).toBe(false);
  });

  test("wheel over the gallery browses it sideways", async ({ page }) => {
    onDesktop("gallery wheel");
    await open(page);
    await toGallery(page);
    const before = await trackScroll(page);
    await wheelOverGallery(page, 120, 6);
    const after = await trackScroll(page);
    expect(after.left).toBeGreaterThan(before.left + 300);
    expect(Math.abs(after.y - before.y)).toBeLessThan(2); // the page stayed put
    await expect(page.locator("#hNow")).not.toHaveText("01");
  });

  test("wheel away from the gallery keeps scrolling the page", async ({ page }) => {
    onDesktop("page wheel");
    await open(page);
    await toGallery(page);
    const before = await trackScroll(page);
    await page.mouse.move(20, 20); // over the header, not the row
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(900);
    const after = await trackScroll(page);
    expect(after.y).toBeGreaterThan(before.y + 300);
    expect(after.left).toBe(before.left);
  });

  test("at the end of the row the wheel carries on down the page", async ({ page }) => {
    onDesktop("gallery end");
    await open(page);
    await toGallery(page);
    await page.evaluate(() => { const t = document.querySelector<HTMLElement>("#htrack")!; t.scrollLeft = t.scrollWidth; });
    await page.waitForTimeout(400);
    const before = await trackScroll(page);
    await wheelOverGallery(page, 300, 2);
    expect((await trackScroll(page)).y).toBeGreaterThan(before.y + 200);
  });

  test("cards swing: the centred card is full size, its neighbours are angled", async ({ page }) => {
    onDesktop("gallery swing");
    await open(page);
    await toGallery(page);
    const s = await page.evaluate(() => {
      const cx = innerWidth / 2;
      const cards = [...document.querySelectorAll<HTMLElement>(".hcard")].map((e) => {
        const b = e.getBoundingClientRect(); const m = new DOMMatrixReadOnly(getComputedStyle(e).transform);
        return { d: Math.abs(b.left + b.width / 2 - cx), scale: Math.hypot(m.m11, m.m12, m.m13) };
      }).sort((a, b) => a.d - b.d);
      return [cards[0].scale, cards[1].scale];
    });
    expect(s[0]).toBeGreaterThan(0.97);
    expect(s[1]).toBeLessThan(0.95);
  });

  test("keyboard focus brings a card into view", async ({ page }) => {
    onDesktop("gallery focus");
    await open(page);
    await page.locator(".hcard").nth(3).focus();
    await page.waitForTimeout(1500);
    const r = await page.locator(".hcard").nth(3).evaluate((e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, w: innerWidth, t: b.top, bot: b.bottom, h: innerHeight }; });
    expect(r.l).toBeGreaterThanOrEqual(0);
    expect(r.r).toBeLessThanOrEqual(r.w);
    expect(r.t).toBeGreaterThanOrEqual(0);
    expect(r.bot).toBeLessThanOrEqual(r.h);
    // the row scrolls itself; the clipped wrapper around it must never be scrolled sideways
    expect(await page.evaluate(() => document.querySelector("#hpin")!.scrollLeft)).toBe(0);
    await expect(page.locator("#hNow")).toHaveText("04");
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

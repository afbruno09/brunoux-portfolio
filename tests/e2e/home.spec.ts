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

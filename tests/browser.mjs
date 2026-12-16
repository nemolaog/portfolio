import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const engine = process.env.BROWSER || "edge";
const browser = await ({ firefox, webkit }[engine] || chromium).launch(
  engine === "edge" ? { channel: "msedge" } : {},
);
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3100";
try {
  for (const width of [1440, 390, 820]) {
    const context = await browser.newContext({
      baseURL,
      viewport: { width, height: 900 },
      reducedMotion: width === 820 ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => console.error(e));
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error(msg.text());
    });
    await page.goto("/");
    const intro = page.locator("dialog");
    if (width !== 820) {
      await intro.waitFor();
      if (width === 390) await page.keyboard.press("Escape");
    }
    await intro.waitFor({ state: "hidden" });
    await page.waitForTimeout(600);
    await page.screenshot({
      path: process.env.TEMP + "/portfolio-" + width + ".png",
    });
    await page.reload();
    await page.waitForTimeout(700);
    assert(!(await intro.isVisible()));
    async function check() {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const violations = (await new AxeBuilder({ page }).analyze()).violations;
      console.log(
        width,
        page.url(),
        violations.map((v) => [v.id, v.nodes[0].html]),
      );
      if (violations.length) process.exitCode = 1;
    }
    await check();
    await page.getByLabel("Toggle color theme").click();
    await page.waitForSelector("html.light");
    if (width === 390) await page.getByLabel("Navigation menu").click();
    await page.locator("nav").getByText("Projects").click();
    await page.waitForURL("**/#projects");
    await page.getByText("View case study").click();
    await page.waitForURL("**/projects/product-explorer");
    await page.waitForTimeout(700);
    await check();
    await context.close();
  }
} finally {
  await browser.close();
}

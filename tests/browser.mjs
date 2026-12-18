import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { projects } from "../data/site.ts";

const engine = process.env.BROWSER || "edge";
const baseURL = process.env.BASE_URL || "http://127.0.0.1:3100";
const fixture = await build({
  stdin: {
    loader: "tsx",
    resolveDir: process.cwd(),
    contents: `
 import {createRoot} from 'react-dom/client';
 import {ProjectCarousel} from './components/ProjectCarousel';
 const slides=Array.from({length:4},(_,i)=><article key={i}>Slide {i}</article>);
 const host=document.createElement("div");
 host.id="carousel-fixture";
 document.body.prepend(host);
 createRoot(host).render(<ProjectCarousel count={slides.length}>{slides}</ProjectCarousel>);
 `,
  },
  bundle: true,
  write: false,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const browser = await ({ firefox, webkit }[engine] || chromium).launch(
  engine === "edge" ? { channel: "msedge" } : {},
);
async function viewportSuite(width) {
  const errors = [];
  let currentPage;
  async function create(options = {}) {
    const context = await browser.newContext({
      baseURL,
      viewport: { width, height: 900 },
      reducedMotion: width === 820 ? "reduce" : "no-preference",
      ...options,
    });
    const page = await context.newPage();
    currentPage = page;
    page.setDefaultTimeout(8500);
    function report(kind, detail) {
      const viewport = page.viewportSize();
      errors.push(
        `${engine} ${viewport.width}x${viewport.height} DPR ${options.deviceScaleFactor ?? 1} ${page.url()} ${kind}: ${detail}`,
      );
    }
    page.on("pageerror", (error) =>
      report("pageerror", error.stack || String(error)),
    );
    page.on("console", (msg) => {
      if (
        msg.type() === "error" ||
        /hydration|didn't match|did not match/i.test(msg.text())
      )
        report("console." + msg.type(), msg.text());
    });
    return page;
  }
  try {
    await suite(width, create);
  } catch (error) {
    const viewport = currentPage?.viewportSize();
    throw new Error(
      [
        `${engine} ${width}px (${viewport?.width}x${viewport?.height}) ${currentPage?.url()}`,
        ...errors,
      ].join("\n"),
      { cause: error },
    );
  }
  assert.deepEqual(errors, []);
  console.log(engine, width, "PASS");
}
async function audit(page) {
  await page.waitForTimeout(620);
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.equal(await page.locator("h1").count(), 1);
  const { violations } = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes[0].html]),
    [],
  );
}
async function intro(create) {
  const p = await create({ reducedMotion: "no-preference" });
  const dialog = p.locator("dialog");
  for (const action of ["Escape", "Skip", "Timeout", "Cleanup"]) {
    await p.goto("/");
    await dialog.waitFor();
    assert(
      await p.evaluate(
        () => getComputedStyle(document.documentElement).overflow === "hidden",
      ),
    );
    await p.mouse.wheel(0, 600);
    await p.waitForTimeout(100);
    assert.equal(await p.evaluate(() => scrollY), 0);
    if (action === "Escape") await p.keyboard.press("Escape");
    if (action === "Cleanup") await dialog.evaluate((el) => el.remove());
    if (action === "Skip")
      await p.getByText("Skip intro", { exact: false }).click();
    await dialog.waitFor({ state: "hidden" });
    assert(
      await p.evaluate(
        () => getComputedStyle(document.documentElement).overflow !== "hidden",
      ),
    );
    await p.reload();
    assert(!(await dialog.isVisible()));
    await p.evaluate(() => sessionStorage.clear());
  }
  await p.goto("/about");
  await p.goto("/#skills");
  assert(!(await dialog.isVisible()));
  await p.goto("/contact");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/");
  assert(!(await dialog.isVisible()));
  await p.context().close();

  const slow = await create({ reducedMotion: "no-preference" });
  let resume;
  const gate = new Promise((resolve) => {
    resume = resolve;
  });
  await slow.route("**/*.js*", async (route) => {
    await gate;
    await route.continue();
  });
  await slow.goto("/", { waitUntil: "commit" });
  await slow.locator("dialog[open]").waitFor();
  await slow.locator("dialog button").click();
  await slow.locator("dialog").waitFor({ state: "hidden" });
  await slow.evaluate(() => {
    window.reopened = false;
    new MutationObserver(() => {
      window.reopened = true;
    }).observe(document.querySelector("dialog"), { attributeFilter: ["open"] });
  });
  resume();
  await slow.waitForLoadState("load");
  await slow.waitForTimeout(450);
  assert.equal(await slow.evaluate(() => window.reopened), false);
  await slow.context().close();
  const ssr = await create({ javaScriptEnabled: false });
  await ssr.goto("/");
  assert(await ssr.locator("h1").isVisible());
  assert(!(await ssr.locator("dialog").isVisible()));
  await ssr.context().close();
}

async function navigation(page, width) {
  const nav = page.locator("nav");
  const menu = page.getByLabel("Navigation menu");
  const mobile = width === 390;
  async function show() {
    if (mobile && !(await nav.isVisible())) {
      const before = await page.evaluate(() => scrollY);
      await menu.click();
      await nav.waitFor();
      await page.waitForTimeout(220);
      assert.equal(await page.evaluate(() => scrollY), before);
    }
  }
  async function selected(name) {
    await page.waitForTimeout(1000);
    await show();
    const current = nav.locator("[aria-current]");
    await current.waitFor();
    await page.waitForFunction(() => {
      const el = document.querySelector("nav [aria-current]");
      return (
        el?.getClientRects().length &&
        getComputedStyle(el).textDecorationLine.includes("underline")
      );
    });
    assert.equal(await current.textContent(), name);
    assert.equal(
      await current.evaluate((el) => getComputedStyle(el).textDecorationLine),
      "underline",
    );
  }
  if (mobile) {
    assert.equal(
      await menu.getAttribute("aria-controls"),
      await nav.getAttribute("id"),
    );
    await menu.focus();
    await page.keyboard.press("Enter");
    await nav.waitFor();
    await page.waitForFunction(
      () => document.activeElement === document.querySelector("nav a"),
    );
    await page.keyboard.press("Tab");
    assert(
      await nav
        .locator("a")
        .nth(1)
        .evaluate((el) => el === document.activeElement),
    );
    await page.keyboard.press("Escape");
    assert(!(await nav.isVisible()));
    assert(await menu.evaluate((el) => el === document.activeElement));
  }
  assert.equal(await nav.locator("a").nth(1).textContent(), "Projects");
  const transitions = [];
  await page.exposeFunction("recordSelection", (name) =>
    transitions.push(name),
  );
  await nav.evaluate((el) =>
    new MutationObserver(() =>
      window.recordSelection(el.querySelector("[aria-current]")?.textContent),
    ).observe(el, { subtree: true, attributeFilter: ["aria-current"] }),
  );
  for (const name of [
    "About",
    "Skills",
    "Contact",
    "Home",
    "Skills",
    "Projects",
  ]) {
    await show();
    transitions.length = 0;
    await nav.getByText(name, { exact: true }).click();
    await page.waitForURL("**/#" + name.toLowerCase());
    if (mobile) await nav.waitFor({ state: "hidden" });
    await selected(name);
    assert.deepEqual(transitions, [name]);
  }
  await page.goBack();
  await selected("Skills");
  await page.goForward();
  await selected("Projects");
  await page.evaluate(() => (location.hash = "about"));
  await selected("About");
  await nav.getByText("Home").click();
  await page.waitForTimeout(100);
  await page.keyboard.press("End");
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await selected("Contact");
  if (mobile) await menu.click();
}

async function carousel(page) {
  // Test the real client component in isolation without any production fixture route.
  await page.addScriptTag({ content: fixture.outputFiles[0].text });
  const row = page
    .locator("body > div")
    .filter({ has: page.getByText("Slide 0", { exact: true }) })
    .getByRole("region");
  await row.waitFor();
  const controls = row.locator("..");
  const next = controls.getByRole("button", { name: "Next project" });
  const prev = controls.getByRole("button", { name: "Previous project" });
  async function at(i) {
    await page.waitForFunction((i) => {
      const row = document.querySelector(
        "#carousel-fixture [aria-label='Featured projects']",
      );
      return (
        Math.abs(row.scrollLeft - row.children[i].offsetLeft) <= 1 &&
        row.children[i].offsetWidth === row.clientWidth
      );
    }, i);
  }
  await at(0);
  assert(await prev.isDisabled());
  await next.dblclick({ delay: 25 });
  await at(2);
  await next.click();
  await at(3);
  assert(await next.isDisabled());
  await prev.dblclick({ delay: 25 });
  await at(1);
  await prev.focus();
  await page.keyboard.press("Enter");
  await at(0);
}
async function keyboardCarousel(page) {
  for (const [action, key, slug] of [
    ["Next project", "Enter", "go-learning-platform"],
    ["Previous project", "Space", "product-explorer"],
  ]) {
    const button = page.getByRole("button", { name: action });
    await button.scrollIntoViewIfNeeded();
    await button.focus();
    await page.keyboard.press(key);
    const link = page
      .locator(`#projects a[href="/projects/${slug}"]`)
      .filter({ hasText: "View case study" });
    await page.waitForFunction((href) => {
      const title = document.activeElement;
      if (
        !title?.matches(".project-title:focus-visible") ||
        title.closest("article")?.querySelector("a")?.getAttribute("href") !==
          href
      )
        return false;
      const r = title.getBoundingClientRect();
      return (
        r.left >= 0 &&
        r.right <= innerWidth &&
        r.bottom <= innerHeight &&
        title.contains(
          document.elementFromPoint(r.left + 2, r.top + r.height / 2),
        )
      );
    }, "/projects/" + slug);
    assert(await button.isDisabled());
    await page.keyboard.press("Tab");
    assert(await link.evaluate((el) => el === document.activeElement));
  }
}
async function disclosure(page) {
  const trigger = page.getByLabel("Navigation menu");
  const links = page.locator("nav a");
  const count = await links.count();
  async function focused(locator) {
    await locator.waitFor();
    await page.waitForFunction(() =>
      document.activeElement?.matches("a,button,[role=region][tabindex='0']"),
    );
    assert(
      await locator.evaluate((el) => el === document.activeElement),
      await page.evaluate(() => document.activeElement.outerHTML.slice(0, 150)),
    );
  }
  async function open() {
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      () => document.activeElement === document.querySelector("nav a"),
    );
  }
  await open();
  await page.keyboard.press("Shift+Tab");
  await focused(trigger);
  await page.keyboard.press("Tab");
  await focused(links.first());
  await page.keyboard.press("Escape");
  await page.locator("nav").waitFor({ state: "hidden" });
  await focused(trigger);
  await open();
  for (let i = 0; i < count; i++) await page.keyboard.press("Tab");
  await page.locator("nav").waitFor({ state: "hidden" });
  const destination = page
    .locator("main [role=region][tabindex='0'],main a,footer a")
    .first();
  await focused(destination);
  await page.waitForFunction(() => {
    const el = document.activeElement;
    const r = el.getBoundingClientRect();
    return (
      r.top >=
        document.querySelector("header").getBoundingClientRect().bottom &&
      r.bottom <= innerHeight &&
      el.contains(
        document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2),
      )
    );
  });
  await page.keyboard.press("Shift+Tab");
  await focused(trigger);
  await open();
  await page.mouse.click(12, 700);
  await page.locator("nav").waitFor({ state: "hidden" });
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");
}
async function portraits(width, create) {
  for (const dpr of [1, 2, 3]) {
    const page = await create({
      viewport: { width, height: width === 390 ? 844 : 900 },
      deviceScaleFactor: dpr,
    });
    await page.goto("/projects/product-explorer");
    await page.locator("main img").first().waitFor();
    if (width === 390 && dpr === 1) await disclosure(page);
    assert.equal(await page.evaluate(() => devicePixelRatio), dpr);
    const images = await page.locator("main img").all();
    for (const image of images.slice(1)) {
      await image.scrollIntoViewIfNeeded();
      const actual = await image.evaluate(async (el) => {
        await el.decode();
        const box = el.getBoundingClientRect();
        return {
          w: box.width,
          h: box.height,
          ratio:
            Number(el.getAttribute("width")) /
            Number(el.getAttribute("height")),
          sizes: el.sizes,
        };
      });
      assert(
        Math.abs(actual.h - 540) < 1 &&
          Math.abs(actual.w - 540 * actual.ratio) < 1,
        JSON.stringify({ dpr, actual }),
      );
      assert(actual.sizes.endsWith(Math.ceil(540 * actual.ratio) + "px"));
    }
    console.log(engine, width, "DPR", dpr, "portraits passed");
    await page.context().close();
  }
}
async function suite(width, create) {
  console.log(engine, width, "welcome");
  await intro(create);
  const p = await create();
  await p.addInitScript(() => sessionStorage.setItem("intro", "1"));
  await p.goto("/");
  await audit(p);
  await p.screenshot({
    path: join(tmpdir(), `portfolio-${engine}-${width}.png`),
  });
  assert.equal(await p.locator("#projects article").count(), projects.length);
  assert.equal(
    await p.getByLabel("Next project").count(),
    Number(projects.length > 1),
  );
  assert.equal(await p.getByText(/project2|Go training/i).count(), 0);
  const email = p.locator("#contact a[href^='mailto:']");
  assert.equal(
    await email.getAttribute("href"),
    "mailto:" + (await email.textContent()),
  );
  await p.getByLabel("Toggle color theme").click();
  await p.waitForSelector("html.light");
  if (width === 1440) await p.setViewportSize({ width, height: 1412 });
  console.log(engine, width, "navigation");
  await navigation(p, width);
  await p.setViewportSize({ width, height: 900 });
  await keyboardCarousel(p);
  await p
    .locator('#projects a[href="/projects/product-explorer"]')
    .filter({ hasText: "View case study" })
    .click();
  await p.waitForURL("**/projects/product-explorer");
  await audit(p);
  assert.equal(
    await p.locator("main img").count(),
    projects.find((project) => project.slug === "product-explorer").images
      .length,
  );
  for (const image of await p.locator("main img").all()) {
    const [src, w, h, sizes] = await image.evaluate((el) => [
      el.src,
      el.width && el.getAttribute("width"),
      el.getAttribute("height"),
      el.sizes,
    ]);
    const file = readFileSync("public" + new URL(src).searchParams.get("url"));
    assert.equal(Number(w), file.readUInt32BE(16));
    assert.equal(Number(h), file.readUInt32BE(20));
    assert(sizes);
  }
  for (const route of ["about", "contact", "projects"]) {
    await p.goto("/" + route);
    await audit(p);
    if (width === 390) await disclosure(p);
    assert(
      (await p.locator('meta[property="og:title"]').getAttribute("content"))
        .toLowerCase()
        .includes(route),
    );
    assert.equal(
      await p.locator("nav [aria-current]").getAttribute("href"),
      "/#" + route,
    );
  }
  console.log(engine, width, "carousel");
  await carousel(p);
  await p.goto("/projects");
  await keyboardCarousel(p);
  await p.getByRole("button", { name: "Next project" }).click();
  const go = p.locator("article").filter({ hasText: "GoSensei" });
  await p.waitForFunction(() => {
    const card = document
      .querySelector('article a[href="/projects/go-learning-platform"]')
      .closest("article");
    return Math.abs(card.offsetLeft - card.parentElement.scrollLeft) <= 1;
  });
  await go.getByText("View case study").click();
  await p.waitForURL("**/projects/go-learning-platform");
  await audit(p);
  assert.equal(await p.locator("h1").textContent(), "GoSensei");
  await p.locator("main img").evaluate((el) => el.decode());
  await p.context().close();
  await portraits(width, create);
}
try {
  const results = await Promise.allSettled([1440, 390, 820].map(viewportSuite));
  for (const result of results)
    if (result.status === "rejected") {
      console.error(result.reason);
      process.exitCode = 1;
    }
} finally {
  await browser.close();
}

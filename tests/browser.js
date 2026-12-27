import { chromium } from "playwright";
import { context } from "esbuild";
import assert from "node:assert/strict";
const server = await context({});
const { port } = await server.serve({ servedir: "dist", host: "127.0.0.1" });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];

  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  await page.goto("http://127.0.0.1:" + port);
  const previews = await page
    .locator("nav canvas")
    .evaluateAll((cs) =>
      cs.map(
        (c) =>
          new Set(
            new Uint32Array(
              c.getContext("2d").getImageData(0, 0, c.width, c.height).data
                .buffer,
            ),
          ).size,
      ),
    );
  assert(previews.length >= 31);
  assert(
    previews.every((n) => n > 1),
    JSON.stringify(previews),
  );
  const pixels = () => page.locator("#print").evaluate((c) => c.toDataURL());
  for (const button of await page.locator("nav button").all()) {
    await button.click();
    const before = await pixels();
    await page.click("#reset");
    assert.ok(before === (await pixels()), await button.textContent());
  }
  await page.click("[value=splits]");
  const original = await pixels();
  await page.fill("[name=detail]", "90");
  const variation = await pixels();
  assert.ok(variation !== original);
  await page.reload();
  assert.ok(variation === (await pixels()));
  await page.click("#reset");
  await page.click("#read");
  await page.waitForSelector("dialog[open]");
  assert.match(await page.textContent("pre"), /function draw/);
  await page.click("#close");
  await Promise.all([page.waitForEvent("download"), page.click("#save")]);
  await page.evaluate(() => window.scrollTo(0, 0));
  if (process.env.CAPTURE) await page.screenshot({ path: "preview.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.dispose();
}

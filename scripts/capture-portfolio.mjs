import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [home, directory] = process.argv.slice(2);
if (!home || !directory)
  throw new Error(
    "Usage: node scripts/capture-portfolio.mjs <home URL> <output directory>",
  );
const origin = new URL(home);
const detail = new URL(
  origin.pathname.startsWith("/spatial/")
    ? "/spatial/ridge/lakus"
    : "/projects/lakus",
  origin,
);
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [768, 1024],
    [390, 844],
    [320, 667],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: width <= 768,
    });
    await page.goto(home, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      for (const img of document.images) img.loading = "eager";
      await Promise.all(Array.from(document.images, (img) => img.decode()));
      await document.fonts.ready;
    });
    const path = (name, ext = "png") =>
      join(directory, width + "-" + name + "." + ext);
    async function capture(name) {
      await page.mouse.move(1, 2);
      await page.waitForTimeout(480);
      return page.screenshot({ path: path(name) });
    }
    async function scrollToElement(selector, gap = 0) {
      await page.locator(selector).evaluate(
        (el, gap) =>
          scrollTo({
            top: scrollY + el.getBoundingClientRect().y - gap,
            behavior: "instant",
          }),
        gap,
      );
    }
    const hero = await capture("hero");
    // A full-page capture can temporarily resize the compositor viewport in Chrome.
    // Reject frames in which the photographed ridgeline no longer matches the viewport.
    const ridgeSample = (buffer, mime) =>
      page.evaluate(
        async ({ source, height, width }) => {
          const img = new Image();
          img.src = source;
          await img.decode();
          const canvas = new OffscreenCanvas(80, 50);
          const context = canvas.getContext("2d");
          context.imageSmoothingQuality = "high";
          context.drawImage(
            img,
            0,
            Math.round(height * 0.25),
            width,
            Math.round(height * 0.45),
            0,
            0,
            80,
            50,
          );
          return Array.from(context.getImageData(0, 0, 80, 50).data).filter(
            (_, i) => i % 4 !== 3,
          );
        },
        {
          source: "data:image/" + mime + ";base64," + buffer.toString("base64"),
          height,
          width,
        },
      );
    const reference = await ridgeSample(hero, "png");
    const session = await page.context().newCDPSession(page);
    const bounds = await session.send("Page.getLayoutMetrics");
    for (let attempt = 1; attempt <= 4; attempt++) {
      const result = await session.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 84,
        fromSurface: true,
        captureBeyondViewport: true,
        clip: {
          x: 0,
          y: 0,
          width,
          height: bounds.cssContentSize.height,
          scale: 1,
        },
      });
      const full = Buffer.from(result.data, "base64");
      const sample = await ridgeSample(full, "jpeg");
      const error =
        sample.reduce(
          (sum, value, i) => sum + Math.abs(value - reference[i]),
          0,
        ) / sample.length;
      if (error < 4) {
        await writeFile(path("full", "jpg"), full);
        break;
      }
      if (attempt === 4)
        throw new Error(
          "Full-page capture changed hero composition at " +
            width +
            "px, RGB MAE " +
            error.toFixed(2),
        );
      await page.waitForTimeout(480);
    }
    await session.detach();
    await scrollToElement("#work");
    await capture("work");
    await page.getByRole("radio", { name: "enbrix", exact: true }).click();
    await page.waitForTimeout(480);
    await capture("enbrix");
    await scrollToElement(".service-head", 80);
    await page.getByRole("radio", { name: "CGP", exact: true }).click();
    await page.waitForTimeout(900);
    await capture("service");
    await scrollToElement("#project-index", 70);
    await capture("index");
    await page
      .locator("#career")
      .evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await page.locator(".sp-skills summary").click();
    await page
      .locator("#career")
      .evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await capture("career");
    await scrollToElement("#contact");
    await capture("contact");
    await page.goto(detail.href, { waitUntil: "networkidle" });
    await capture("detail");
    await page.getByRole("combobox").click();
    await capture("picker");
    await page.close();
    console.log(width, height);
  }
} finally {
  await browser.close();
}

import { expect, test } from "@playwright/test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
for (const mode of ["unavailable", "lost"]) {
  test("navigation with WebGL2 " + mode, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((mode) => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === "webgl2" && mode === "unavailable") return null;
        const context = get.call(this, type, ...args);
        if (type === "webgl2" && context) window.testGlass = context;
        return context;
      };
    }, mode);
    await page.goto("/");
    if (mode === "lost") {
      await expect(page.locator(".ridge-lens")).toHaveAttribute(
        "data-glass-ready",
        "",
      );
      await page.evaluate(() =>
        window.testGlass.getExtension("WEBGL_lose_context").loseContext(),
      );
      await expect(page.locator(".ridge-lens")).not.toHaveAttribute(
        "data-glass-ready",
        "",
      );
    } else {
      await expect(page.locator("[data-glass-ready]")).toHaveCount(0);
    }
    await page.getByRole("radio", { name: "enbrix", exact: true }).click();
    await expect(page.locator(".enbrix-spread")).toBeVisible();
    await page.locator(".enbrix-spread .spread-evidence a").click();
    await expect(page.locator("h1")).toHaveText("enbrix");
    await page.getByRole("link", { name: "프로젝트 목록" }).click();
    await expect(page.locator("#project-enbrix")).toBeInViewport();
    if (mode === "lost")
      await expect(page.locator("[data-glass-ready]").first()).toBeAttached();
    expect(errors).toEqual([]);
  });
}

test("drag changes the selected engineering case", async ({ page }) => {
  await page.goto("/");
  const group = page.locator(".exhibit-head [role=radiogroup]");
  await group.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.waitForFunction(
    () =>
      document.querySelector(".ridge-lens")?.hasAttribute("data-glass-ready") ||
      document.querySelector(".sp-nav [data-glass-ready]"),
  );
  const [left, right] = await Promise.all([
    group.getByRole("radio", { name: "LAKUS" }).boundingBox(),
    group.getByRole("radio", { name: "enbrix" }).boundingBox(),
  ]);
  await page.mouse.move(left.x + left.width / 2, left.y + left.height / 2);
  await page.mouse.down();
  await expect(group).toHaveAttribute("data-glass-moving", "");
  await page.mouse.move(right.x + right.width / 2, right.y + right.height / 2, {
    steps: 14,
  });
  await page.mouse.up();
  await expect(group.getByRole("radio", { name: "enbrix" })).toBeChecked();
});

test("native touch swipe changes the selected service", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Native touch injection uses Chrome DevTools Protocol.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const track = page.locator(".service-track");
  await track.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const { y } = await track.boundingBox(),
    client = await page.context().newCDPSession(page);
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const point = (x) => [{ x, y: y + 80 }];
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: point(325),
  });
  for (let x = 313; x > 55; x -= 12) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: point(x),
    });
    await page.waitForTimeout(12);
  }
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(
    page.getByRole("radio", { name: "SuperClub Next", exact: true }),
  ).not.toBeChecked();
  await client.detach();
});

test("accessibility in reading and control states", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("/");
  const audit = async (state) => {
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const issues = await page.evaluate(async () => {
      const { violations } = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      });
      return violations.map((x) => ({
        rule: x.id,
        nodes: x.nodes.map((n) => ({
          target: n.target,
          failure: n.failureSummary,
        })),
      }));
    });
    expect(issues, state).toEqual([]);
  };
  await audit("hero");
  for (const [name, selector] of [
    ["case", "#work"],
    ["service", ".service-head"],
    ["index", "#project-index"],
    ["career", "#career"],
    ["contact", "#contact"],
  ]) {
    await page
      .locator(selector)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    if (name === "career") await page.locator(".sp-skills summary").click();
    await audit(name);
    if (name === "case") {
      await page.getByRole("radio", { name: "enbrix", exact: true }).click();
      await audit("enbrix");
    }
    if (name === "service") {
      await page.getByRole("radio", { name: "CGP", exact: true }).click();
      await audit("CGP");
    }
  }
  await page.goto("/projects/lakus");
  await audit("detail");
  await page.getByRole("combobox").click();
  await audit("open picker");
});

test("loss and restoration reconnect mounted glass on a single canvas", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    const seen = new WeakSet();
    window.contextCount = 0;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      const gl = get.call(this, type, ...args);
      if (type === "webgl2" && gl && !seen.has(gl)) {
        seen.add(gl);
        window.contextCount++;
        window.loss = gl.getExtension("WEBGL_lose_context");
      }
      return gl;
    };
  });
  await page.goto("/");
  const lens = page.locator(".ridge-lens");
  await expect(lens).toHaveAttribute("data-glass-ready", "");
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => window.loss.loseContext());
    await expect(lens).not.toHaveAttribute("data-glass-ready", "");
    await page.evaluate(() => window.loss.restoreContext());
    await expect(lens).toHaveAttribute("data-glass-ready", "");
  }
  expect(await page.evaluate(() => window.contextCount)).toBe(1);
  await page.getByRole("radio", { name: "enbrix", exact: true }).click();
  await expect(page.locator(".enbrix-spread")).toBeVisible();
  expect(errors).toEqual([]);
});

test("slow hero images reuse the responsive selection for glass", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const urls = [];
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    window.heroPaints = [];
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      if (
        image instanceof HTMLImageElement &&
        image.parentElement?.classList.contains("ridge-plane")
      )
        window.heroPaints.push(image.currentSrc);
      return draw.call(this, image, ...args);
    };
  });
  await page.route("**/_next/image?*", async (route) => {
    const url = new URL(route.request().url());
    if (/5796|foreground/.test(url.searchParams.get("url"))) {
      urls.push(url.href);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    await route.continue();
  });
  await page.goto("/");
  await expect(page.locator(".ridge-lens")).toHaveAttribute(
    "data-glass-ready",
    "",
  );
  const selected = await page
    .locator(".ridge-plane img")
    .evaluateAll((imgs) => imgs.map((img) => img.currentSrc));
  await expect
    .poll(() => page.evaluate(() => window.heroPaints))
    .toContain(selected[0]);
  expect(urls.sort()).toEqual([...selected].sort());
});

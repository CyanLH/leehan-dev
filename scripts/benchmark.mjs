import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";

const [home, output, repeats = "3"] = process.argv.slice(2);
if (!home || !output)
  throw new Error(
    "Usage: node scripts/benchmark.mjs <home URL> <output JSON> [repeats]",
  );
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const samples = [];

function instrument() {
  const stats = (window.benchmark = {
    contexts: 0,
    draws: 0,
    textures: 0,
    buffers: 0,
    programs: 0,
    uploads: 0,
    uploadMs: 0,
    paints: 0,
    paintMs: 0,
    cls: 0,
    lcp: 0,
    blocking: [],
    events: [],
  });
  const contexts = new WeakSet();
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    const context = get.call(this, type, ...args);
    if (type === "webgl2" && context && !contexts.has(context)) {
      contexts.add(context);
      stats.contexts++;
    }
    return context;
  };
  for (const [kind, key] of [
    ["Texture", "textures"],
    ["Buffer", "buffers"],
    ["Program", "programs"],
  ]) {
    const live = new WeakSet();
    const gl = WebGL2RenderingContext.prototype;
    const create = gl["create" + kind],
      del = gl["delete" + kind];
    gl["create" + kind] = function (...args) {
      const object = create.apply(this, args);
      if (object) {
        live.add(object);
        stats[key]++;
      }
      return object;
    };
    gl["delete" + kind] = function (object) {
      if (live.delete(object)) stats[key]--;
      return del.call(this, object);
    };
  }
  function wrap(proto, name, count, time) {
    const original = proto[name];
    proto[name] = function (...args) {
      stats[count]++;
      if (!time) return original.apply(this, args);
      const start = performance.now();
      const result = original.apply(this, args);
      stats[time] += performance.now() - start;
      return result;
    };
  }
  wrap(WebGL2RenderingContext.prototype, "drawArrays", "draws");
  wrap(
    WebGL2RenderingContext.prototype,
    "texSubImage2D",
    "uploads",
    "uploadMs",
  );
  wrap(CanvasRenderingContext2D.prototype, "drawImage", "paints", "paintMs");
  for (const type of [
    "largest-contentful-paint",
    "layout-shift",
    "longtask",
    "event",
  ]) {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (type === "largest-contentful-paint") stats.lcp = e.startTime;
        if (type === "layout-shift" && !e.hadRecentInput) stats.cls += e.value;
        if (type === "longtask") stats.blocking.push([e.startTime, e.duration]);
        if (type === "event" && e.interactionId)
          stats.events.push([e.name, e.duration]);
      }
    }).observe({
      type,
      buffered: true,
      ...(type === "event" ? { durationThreshold: 16 } : {}),
    });
  }
}

async function sample(width, height, dpr, run) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    hasTouch: width < 500,
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await page.addInitScript(instrument);
  await page.goto(home, { waitUntil: "load" });
  await page.waitForTimeout(2000);
  const initial = await page.evaluate(() => {
    const s = window.benchmark;
    const fcp =
      performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
    const res = performance.getEntriesByType("resource");
    const wire = (items) =>
      items.reduce((total, e) => total + e.transferSize, 0);
    return {
      lcp: s.lcp,
      cls: s.cls,
      tbt: s.blocking
        .filter(([start]) => start >= fcp)
        .reduce((total, [, duration]) => total + Math.max(0, duration - 50), 0),
      js: wire(res.filter((e) => new URL(e.name).pathname.endsWith(".js"))),
      images: wire(res.filter((e) => e.name.includes("/_next/image"))),
      resources: res
        .filter((e) => e.name.includes("/_next/image"))
        .map((e) => ({ url: new URL(e.name).search, bytes: e.transferSize })),
      hero: document.querySelector(".ridge-plane img").currentSrc,
      contexts: s.contexts,
    };
  });
  const metrics = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics.map(
        ({ name, value }) => [name, value],
      ),
    );
  async function interval(action) {
    const before = await metrics(),
      countersBefore = await page.evaluate(() => ({ ...window.benchmark })),
      start = performance.now();
    await action();
    const elapsed = performance.now() - start,
      after = await metrics(),
      countersAfter = await page.evaluate(() => ({ ...window.benchmark }));
    return {
      elapsedMs: elapsed,
      cpuMsPerSec: ((after.TaskDuration - before.TaskDuration) * 1e6) / elapsed,
      draws: countersAfter.draws - countersBefore.draws,
      uploads: countersAfter.uploads - countersBefore.uploads,
      uploadMs: countersAfter.uploadMs - countersBefore.uploadMs,
      canvasDrawImage: countersAfter.paints - countersBefore.paints,
      canvasMs: countersAfter.paintMs - countersBefore.paintMs,
    };
  }
  const idle = await interval(() => page.waitForTimeout(900));
  async function frames(action) {
    await page.evaluate(() => {
      window.intervals = [];
      let last = performance.now();
      const tick = (now) => {
        window.intervals.push(now - last);
        last = now;
        window.sampleFrame = requestAnimationFrame(tick);
      };
      window.sampleFrame = requestAnimationFrame(tick);
    });
    await action();
    return page.evaluate(() => {
      cancelAnimationFrame(window.sampleFrame);
      const v = window.intervals.slice(1).sort((a, b) => a - b);
      return {
        n: v.length,
        p95: v[Math.max(0, Math.ceil(v.length * 0.95) - 1)],
        over33: v.filter((ms) => ms > 33.4).length,
      };
    });
  }
  let scrollFrames;
  const scroll = await interval(async () => {
    scrollFrames = await frames(async () => {
      for (let i = 0; i < 10; i++) {
        await page.mouse.wheel(0, 80);
        await page.waitForTimeout(55);
      }
      await page.waitForTimeout(180);
    });
  });
  await page
    .locator("#work")
    .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
  const lensFrames = await frames(async () => {
    await page.getByRole("radio", { name: "enbrix", exact: true }).click();
    await page.waitForTimeout(600);
  });
  await page
    .locator(".service-head")
    .evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  const railFrames = await frames(async () => {
    await page.getByRole("radio", { name: "CGP", exact: true }).click();
    await page.waitForTimeout(720);
  });
  const delays = await page.evaluate(() => window.benchmark.events);
  const memory = [];
  for (let i = 0; i < 4; i++) {
    await page.locator("#project-creta-admin").click();
    await page.locator(".case-bar").waitFor();
    await page.getByRole("link", { name: "프로젝트 목록" }).click();
    await page.locator("#project-creta-admin").waitFor();
    await page.waitForTimeout(420);
    await cdp.send("HeapProfiler.collectGarbage");
    const perf = await metrics(),
      dom = await cdp.send("Memory.getDOMCounters");
    memory.push({
      heap: perf.JSHeapUsedSize,
      ...dom,
      ...(await page.evaluate(() => {
        const { textures, buffers, programs, contexts } = window.benchmark;
        return {
          textures,
          buffers,
          programs,
          contexts,
          canvas: document.querySelectorAll("canvas").length,
        };
      })),
    });
  }
  await page.close();
  return {
    width,
    height,
    dpr,
    run,
    initial,
    idle,
    scroll,
    scrollFrames,
    lensFrames,
    railFrames,
    delays,
    memory,
  };
}
try {
  for (let run = 1; run <= Number(repeats); run++)
    for (const viewport of [
      [1440, 900, 1],
      [390, 844, 2],
    ]) {
      samples.push(await sample(...viewport, run));
      await writeFile(
        output,
        JSON.stringify({ browser: browser.version(), home, samples }, null, 2) +
          "\n",
      );
      console.log(run, viewport[0]);
    }
} finally {
  await browser.close();
}

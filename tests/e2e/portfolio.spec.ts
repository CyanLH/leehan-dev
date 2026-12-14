import { expect, test as base } from "@playwright/test";
import { projects } from "../../data/portfolio";

const test = base.extend<{ browserHealth: void }>({
  browserHealth: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("response", (res) => {
        if (res.status() >= 400) errors.push(res.status() + " " + res.url());
      });
      page.on("requestfailed", (req) => {
        if (!/cancel|abort/i.test(req.failure()?.errorText ?? ""))
          errors.push(req.url() + " " + req.failure()?.errorText);
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

test("directory, old bookmarks, canonical URLs and PDF", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator("#project-index li a")).toHaveCount(
    projects.length,
  );
  for (const project of projects) {
    const path = "/projects/" + project.slug;
    await expect(page.locator("#project-" + project.slug)).toHaveAttribute(
      "href",
      path,
    );
    await expect(
      page.locator("#career").getByRole("link", {
        name: project.name,
        exact: true,
      }),
    ).toHaveAttribute("href", path);
    for (const direction of ["ridge", "proof"]) {
      const response = await request.get(
        "/spatial/" + direction + "/" + project.slug,
        { maxRedirects: 0 },
      );
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(path);
    }
    await page.goto(path);
    await expect(page.locator("h1")).toHaveText(project.name);
    await expect(page.locator("main > header > p")).toHaveText(project.company);
    const card = "/share/" + project.slug + ".jpg";
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://leehan-dev.vercel.app" + card,
    );
    const preview = await request.get(card);
    expect(preview.status()).toBe(200);
    expect(preview.headers()["content-type"]).toContain("image/jpeg");
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      "https://leehan-dev.vercel.app" + path,
    );
    await expect(
      page.getByRole("link", { name: "프로젝트 목록" }),
    ).toHaveAttribute("href", "/#project-" + project.slug);
    await page.goto("/");
  }
  const pdf = await request.get("/resume/leehan-frontend-resume.pdf");
  expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");
  for (const path of [
    "/spatial",
    "/spatial/ridge/monogram",
    "/spatial/proof",
    "/lens/a",
    "/projects/not-a-project",
  ])
    expect((await request.get(path)).status()).toBe(404);
});

test("case and service choices survive detail navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "LAKUS", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".enbrix-spread")).toBeVisible();
  await page.locator(".enbrix-spread .spread-evidence a").click();
  await expect(page).toHaveURL(/\/projects\/enbrix$/);
  await page.goBack();
  await expect(
    page.getByRole("radio", { name: "enbrix", exact: true }),
  ).toBeChecked();
  const options = page.getByRole("radiogroup", { name: "서비스 화면 선택" });
  await options.getByRole("radio", { name: "CGP", exact: true }).click();
  await expect(
    options.getByRole("radio", { name: "CGP", exact: true }),
  ).toBeChecked();
  const title = page.locator(".print-cgp .service-caption a");
  await title.evaluate((a) =>
    a.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await title.click();
  await expect(page).toHaveURL(/\/projects\/cgp$/);
  await expect(page.locator("h1")).toHaveText("CGP");
  // A smooth scroll from the previous page can restart after the first paint.
  await page.waitForTimeout(900);
  await expect(page.locator("h1")).toBeInViewport();
  await expect(page.locator(".case-bar")).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(
    options.getByRole("radio", { name: "CGP", exact: true }),
  ).toBeChecked();
  await expect
    .poll(() =>
      page
        .locator(".print-cgp")
        .evaluate((e) => e.getBoundingClientRect().right <= innerWidth + 1),
    )
    .toBe(true);
  await page.goto("/projects/lakus");
  await page.getByRole("combobox").click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "CRETA Admin", exact: true }).click();
  await page.getByRole("link", { name: "프로젝트 목록" }).click();
  await expect(page).toHaveURL(/\/#project-creta-admin$/);
  await expect
    .poll(() =>
      page.locator("#project-creta-admin").evaluate((e) => {
        const b = e.getBoundingClientRect();
        return e.contains(
          document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2),
        );
      }),
    )
    .toBe(true);
});

test("keyboard, reduced motion, narrow layout and contact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press(
    page.context().browser()?.browserType().name() === "webkit"
      ? "Alt+Tab"
      : "Tab",
  );
  await expect(page.getByRole("link", { name: "본문으로 이동" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.locator(".sp-nav a[href='#work']").click();
  await expect(page.locator(".sp-nav a[aria-current]")).toHaveAttribute(
    "href",
    "#work",
  );
  await page.getByRole("radio", { name: "enbrix", exact: true }).click();
  await expect(page.locator(".exhibit-head [data-glass-moving]")).toHaveCount(
    0,
  );
  await page.locator(".sp-skills summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".sp-skills")).toHaveAttribute("open", "");
  await page.locator(".sp-nav a[href='#contact']").click();
  await expect(page.locator(".sp-nav a[aria-current]")).toHaveAttribute(
    "href",
    "#contact",
  );
  await expect(page.locator(".author-email")).toHaveAttribute(
    "href",
    "mailto:dlgksk5@gmail.com",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
});

test("server-rendered index and case records work without scripts", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
  });
  try {
    const p = await context.newPage();
    await p.goto("/");
    await p.locator(".ridge-lens").click();
    await p.locator("#project-liveconnect-china").click();
    await expect(p.locator("h1")).toHaveText("Liveconnect CHINA");
    await p.getByRole("link", { name: "프로젝트 목록" }).click();
    await expect(p.locator(".career-skills > p")).toContainText("렌더링 성능");
  } finally {
    await context.close();
  }
});

test("career navigation clears the heading at tablet and desktop widths", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator('.sp-nav a[href="#career"]').click();
    await expect(page.locator(".sp-nav [aria-current]")).toHaveAttribute(
      "href",
      "#career",
    );
    await expect
      .poll(async () => {
        const heading = await page.locator("#history-heading").boundingBox();
        const nav = await page.locator(".sp-nav").boundingBox();
        return heading && nav && heading.y >= nav.y + nav.height;
      })
      .toBe(true);
  }
});

test("Tab enters the selected service and follows the focused card", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const radios = page.locator(".service-head [role=radio]");
  await radios.first().focus();
  for (let i = 1; i < 4; i++) await page.keyboard.press("ArrowRight");
  await expect(radios.last()).toBeChecked();
  // WebKit on macOS includes links in sequential focus navigation with Option.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  const back = browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab";
  for (const [key, slug] of [
    [tab, "cgp"],
    [tab, "cgp"],
    [back, "cgp"],
    [back, "creta"],
    [back, "creta"],
    [back, "diverse"],
    [tab, "creta"],
  ]) {
    await page.keyboard.press(key);
    const link = page.locator(".service-track a:focus");
    await expect(link).toHaveAttribute("href", "/projects/" + slug);
    await expect(page.locator(".print-" + slug)).toBeInViewport({
      ratio: 0.99,
    });
    await expect(
      page.getByRole("radio", { name: slug.toUpperCase(), exact: true }),
    ).toBeChecked();
    await expect(page).toHaveURL(new RegExp("service=" + slug));
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(
    "all records fit 320px with JS " + javaScriptEnabled,
    async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width: 320, height: 667 },
        javaScriptEnabled,
      });
      try {
        const page = await context.newPage();
        for (const { slug } of projects) {
          await page.goto("/projects/" + slug);
          await page.evaluate(() => document.fonts.ready);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            slug,
          ).toBe(320);
        }
      } finally {
        await context.close();
      }
    },
  );
}

test("wide hero keeps the role clear of the navigation", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1280, 720],
    [1440, 768],
    [1920, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const role = await page.locator(".ridge-type p").boundingBox();
    const nav = await page.locator(".sp-nav").boundingBox();
    expect(nav && role && role.y >= nav.y + nav.height).toBe(true);
  }
});

import { expect, test } from "@playwright/test";

const VIEWPORTS = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440];

test("draft lessons are strictly excluded from routes, search, listings, and sitemap", async ({
  page,
}) => {
  const draftResp = await page.goto("/technologies/sql/window-functions-draft");
  expect(draftResp?.status()).toBe(404);

  await page.goto("/technologies/sql");
  await expect(page.getByText("Window Functions (Draft)")).toHaveCount(0);

  await page.goto("/search?q=window-functions-draft");
  await expect(page.getByText("Window Functions (Draft)")).toHaveCount(0);

  const sitemapResp = await page.request.get("/sitemap.xml");
  expect(sitemapResp.status()).toBe(200);
  const sitemapXml = await sitemapResp.text();
  expect(sitemapXml).toContain("/technologies/sql/introduction-to-sql");
  expect(sitemapXml).not.toContain("window-functions-draft");
});

test("lesson experience: mode toggle, bookmark, completion persistence across reload, and SQL visualizer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/technologies/sql/sql-joins-explained");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("SQL Joins Explained Visually");

  // Toggle Revise for Exams mode
  const reviseTab = page.getByRole("tab", { name: /Revise for Exams/i });
  await reviseTab.click();
  await expect(page.getByText("High-Yield Exam Takeaways")).toBeVisible();

  // Toggle back to Understand Completely
  await page.getByRole("tab", { name: /Understand Completely/i }).click();
  await expect(
    page.getByRole("heading", { name: "Why Do We Split Data Across Tables?" }),
  ).toBeVisible();

  // Interactive SQL Join Visualizer works
  await expect(page.getByText("3 result rows")).toBeVisible();
  await page.getByRole("tab", { name: /FULL OUTER JOIN/i }).click();
  await expect(page.getByText("5 result rows")).toBeVisible();

  // Bookmark and Mark Complete
  await page.getByRole("button", { name: /^Bookmark$/i }).click();
  await expect(page.getByRole("button", { name: /Bookmarked/i })).toBeVisible();

  await page.getByRole("button", { name: /Mark Complete/i }).click();
  await expect(page.getByRole("button", { name: /Completed/i })).toBeVisible();

  // Reload and verify localStorage persistence
  await page.reload();
  await expect(page.getByRole("button", { name: /Bookmarked/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Completed/i })).toBeVisible();

  // Verify Progress page reflects genuine completion & bookmark
  await page.goto("/progress");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your Learning Progress");
  await expect(page.getByText("SQL Joins Explained Visually").first()).toBeVisible();
});

test("lesson pages with Python, NumPy, Pandas, and ML visualizers render with zero console errors", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  const lessonRoutes = [
    "/technologies/python/python-loops-and-iteration",
    "/technologies/numpy/numpy-arrays-and-broadcasting",
    "/technologies/pandas/pandas-dataframes-essentials",
    "/technologies/machine-learning/linear-regression-intuition",
    "/technologies/machine-learning/decision-trees-and-overfitting",
  ];

  for (const route of lessonRoutes) {
    await page.setViewportSize({ width: 375, height: 812 });
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const overflowDetails = await page.evaluate(() => {
      const cw = document.documentElement.clientWidth;
      const sw = document.documentElement.scrollWidth;
      if (sw <= cw) return null;
      const bad = Array.from(document.querySelectorAll("*"))
        .filter((el) => el.getBoundingClientRect().right > cw + 1)
        .slice(0, 6)
        .map((el) => ({
          tag: el.tagName,
          cls: String(el.className).slice(0, 70),
          right: Math.round(el.getBoundingClientRect().right),
        }));
      return { cw, sw, route: location.pathname, bad };
    });
    expect(overflowDetails, `Overflow on ${route}: ${JSON.stringify(overflowDetails)}`).toBeNull();
  }

  expect(consoleErrors).toEqual([]);
});

test("all target viewports have zero horizontal overflow on lesson and practice routes", async ({
  page,
}) => {
  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 800 });

    for (const url of ["/", "/technologies/sql", "/technologies/sql/sql-joins-explained", "/practice"]) {
      const resp = await page.goto(url);
      expect(resp?.status()).toBe(200);
      const overflowDetails = await page.evaluate(() => {
        const cw = document.documentElement.clientWidth;
        const sw = document.documentElement.scrollWidth;
        if (sw <= cw) return null;
        const bad = Array.from(document.querySelectorAll("*"))
          .filter((el) => el.getBoundingClientRect().right > cw + 1)
          .slice(0, 6)
          .map((el) => ({
            tag: el.tagName,
            cls: String(el.className).slice(0, 70),
            right: Math.round(el.getBoundingClientRect().right),
          }));
        return { cw, sw, bad };
      });
      expect(
        overflowDetails,
        `Overflow detected on ${url} at ${width}px: ${JSON.stringify(overflowDetails)}`,
      ).toBeNull();
    }
  }
});

test("security headers, search query filtering, and Practice Arena E2E flow", async ({ page }) => {
  const homeResp = await page.goto("/");
  expect(homeResp?.status()).toBe(200);
  const headers = homeResp?.headers() ?? {};
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).not.toContain("unsafe-eval");

  // Search query filtering
  await page.goto("/search?q=joins");
  await expect(page.getByText("SQL Joins Explained Visually")).toBeVisible();

  // Practice Arena E2E flow
  await page.goto("/practice");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Practice Arena");

  const answers = [
    "FROM",
    "The customer appears with NULL for o.id",
    "WHERE discount IS NULL",
    "HAVING filters aggregated groups after GROUP BY",
  ];
  for (let i = 0; i < answers.length; i += 1) {
    await page.getByRole("radio", { name: answers[i]! }).click();
    await page.getByRole("button", { name: "Check Answer" }).click();
    if (i < answers.length - 1) {
      await page.getByRole("button", { name: "Next Question" }).click();
    } else {
      await page.getByRole("button", { name: /Finish & Review Score/i }).click();
    }
  }
  await expect(page.getByText(/You scored 4 out of 4/i)).toBeVisible();
});

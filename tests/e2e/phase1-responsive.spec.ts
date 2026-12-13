import { expect, test } from "@playwright/test";

const TARGET_VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 640 },
  { name: "mobile-350", width: 350, height: 704 },
  { name: "mobile-360", width: 360, height: 740 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

for (const vp of TARGET_VIEWPORTS) {
  test(`home renders cleanly with no overflow or console errors at ${vp.name}`, async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/MEDHAS is a product by/i)).toBeVisible();

    const os7Link = page.getByRole("link", { name: "OS7" });
    await expect(os7Link).toHaveAttribute("href", "https://os7.in/");

    // Scroll to bottom and verify OS7 link is completely above the mobile bottom navigation
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const bottomNavClear = await page.evaluate(() => {
      const bottomNav = document.querySelector('nav[aria-label="Mobile bottom navigation"]');
      if (!bottomNav || window.getComputedStyle(bottomNav).display === "none") return true;
      const os7 = Array.from(document.querySelectorAll("footer a")).find((a) =>
        a.textContent?.includes("OS7"),
      );
      if (!os7) return true;
      return os7.getBoundingClientRect().bottom <= bottomNav.getBoundingClientRect().top + 1;
    });
    expect(bottomNavClear).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));

    // Verify no unintended horizontal page overflow
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasOverflow).toBe(false);

    // Verify all visible images loaded properly
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("img"))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"));
    });
    expect(brokenImages).toEqual([]);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
}

test("mobile navigation drawer opens and closes via button and Escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const openBtn = page.getByRole("button", { name: "Open navigation menu" });
  await expect(openBtn).toBeVisible();
  await openBtn.click();

  const drawer = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(drawer).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});

test("not-found route renders 404 UI cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto("/non-existent-concept-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "We couldn't find that lesson or page",
  );
});

test("homepage Continue Learning and Bookmarks cards fit without clipping at 320px and 350px", async ({
  page,
}) => {
  const payload = JSON.stringify({
    version: 1,
    completedLessons: {},
    sectionProgress: {},
    bookmarks: {
      "numpy/numpy-arrays-and-broadcasting": {
        lessonId: "numpy/numpy-arrays-and-broadcasting",
        savedAt: "2026-12-12T10:00:00.000Z",
      },
    },
    lastVisitedLesson: {
      lessonId: "numpy/numpy-arrays-and-broadcasting",
      href: "/technologies/numpy/numpy-arrays-and-broadcasting",
      title: "NumPy Arrays, Slicing, and Broadcasting",
      technologyName: "NumPy",
      visitedAt: "2026-12-13T10:00:00.000Z",
    },
    quizResults: [],
    streak: {
      currentStreak: 3,
      longestStreak: 3,
      activeDates: ["2026-12-11", "2026-12-12", "2026-12-13"],
      lastActiveDate: "2026-12-13",
    },
    preferences: {
      defaultLearningMode: "understand",
    },
  });

  await page.addInitScript((val) => {
    window.localStorage.setItem("medhas.learner.v1", val);
  }, payload);

  for (const width of [320, 350]) {
    await page.setViewportSize({ width, height: 704 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Continue Learning" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Resume Lesson/i })).toBeVisible();

    const clipped = await page.evaluate(() => {
      const iw = window.innerWidth;
      const targets = Array.from(
        document.querySelectorAll('section[aria-labelledby="personal-progress-heading"] *'),
      );
      return targets
        .filter((el) => el.getBoundingClientRect().right > iw + 1)
        .map((el) => ({ tag: el.tagName, right: Math.round(el.getBoundingClientRect().right) }));
    });
    expect(clipped).toEqual([]);
  }
});

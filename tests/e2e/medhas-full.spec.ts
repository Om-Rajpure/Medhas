import { expect, test } from "@playwright/test";

const VIEWPORTS = [320, 350, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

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
  expect(sitemapXml).toContain("/technologies/sql/topic-01-sql-database-fundamentals");
  expect(sitemapXml).toContain(
    "/technologies/sql/topic-04-oracle-character-large-object-data-types/char-data-type",
  );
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
  await expect(page.locator("header").getByRole("button", { name: /Completed/i })).toBeVisible();

  // Reload and verify localStorage persistence
  await page.reload();
  await expect(page.getByRole("button", { name: /Bookmarked/i })).toBeVisible();
  await expect(page.locator("header").getByRole("button", { name: /Completed/i })).toBeVisible();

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
    if (msg.type() === "error") consoleErrors.push(`[${page.url()}] ${msg.text()}`);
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
  test.setTimeout(120_000);
  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 800 });

    for (const url of [
      "/",
      "/technologies/sql",
      "/technologies/sql/topic-01-sql-database-fundamentals",
      "/technologies/sql/topic-01-sql-database-fundamentals/introduction-to-sql",
      "/technologies/sql/topic-01-sql-database-fundamentals/understanding-data",
      "/technologies/sql/topic-01-sql-database-fundamentals/entity-attribute-and-data",
      "/technologies/sql/topic-01-sql-database-fundamentals/introduction-to-database",
      "/technologies/sql/topic-01-sql-database-fundamentals/crud-operations",
      "/technologies/sql/topic-02-database-management-systems",
      "/technologies/sql/topic-02-database-management-systems/introduction-to-dbms",
      "/technologies/sql/topic-02-database-management-systems/features-and-responsibilities-of-dbms",
      "/technologies/sql/topic-02-database-management-systems/types-of-dbms",
      "/technologies/sql/topic-02-database-management-systems/introduction-to-rdbms",
      "/technologies/sql/topic-03-relational-database-concepts",
      "/technologies/sql/topic-03-relational-database-concepts/relational-model-and-e-f-codd",
      "/technologies/sql/topic-03-relational-database-concepts/tables-rows-columns-and-cells",
      "/technologies/sql/topic-03-relational-database-concepts/atomic-values-and-multiple-tables",
      "/technologies/sql/topic-03-relational-database-concepts/metadata",
      "/technologies/sql/topic-03-relational-database-concepts/data-types-and-constraints",
      "/technologies/sql/topic-04-oracle-character-large-object-data-types/char-data-type",
      "/technologies/sql/sql-joins-explained",
      "/practice",
    ]) {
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

test("SQL 5-Topic & Section architecture: overview, dedicated section pages, 3 modes, bookmarks, completion, continue learning, and desktop/mobile nav", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`[${page.url()}] ${msg.text()}`);
  });

  // 1. SQL Learning Path displays all 5 topics
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/technologies/sql");
  for (const title of [
    "SQL & Database Fundamentals",
    "Database Management Systems",
    "Relational Database Concepts",
    "Oracle Character & Large Object Data Types",
    "Oracle Date & Numeric Data Types",
  ]) {
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }

  // 2. Open Topic 01 Overview
  await page.getByRole("link", { name: /SQL & Database Fundamentals/i }).first().click();
  await expect(page).toHaveURL(/\/technologies\/sql\/topic-01-sql-database-fundamentals$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "SQL & Database Fundamentals",
  );
  await expect(page.getByText("0 of 5 sections completed")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What You Will Learn" })).toBeVisible();

  // 3. Start with Section 01 -> dedicated URL
  await page.getByRole("link", { name: /Start with Section 01/i }).click();
  await expect(page).toHaveURL(
    /\/technologies\/sql\/topic-01-sql-database-fundamentals\/introduction-to-sql$/,
  );
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText(
    "Section 01: Introduction to SQL",
  );

  // 4. All 3 learning modes available & keyboard accessible with populated content
  await expect(page.getByRole("tab", { name: "Understand Completely" })).toBeVisible();
  await page.getByRole("button", { name: "Show students from Mumbai" }).click();
  await expect(page.getByText(/Simulated Result Table \(2 of 4 rows\)/i)).toBeVisible();

  await page.getByRole("tab", { name: "Revise for Exams" }).click();
  await expect(page.getByRole("heading", { name: /Exam Revision — Section 01/i })).toBeVisible();
  await page.getByRole("tab", { name: "Interview Preparation" }).click();
  await expect(
    page.getByRole("heading", { name: /Interview Preparation — Section 01/i }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Understand Completely" }).click();

  // 5. Bookmark & explicit Section Completion persist across reload
  await page.getByRole("button", { name: /^Bookmark$/i }).click();
  await page.locator("header").getByRole("button", { name: /^Mark Complete$/i }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /Bookmarked/i })).toBeVisible();
  await expect(page.locator("header").getByRole("button", { name: /Completed/i })).toBeVisible();
  await expect(page.getByText("Topic: 1/5 (20%)")).toBeVisible();

  // 6. Desktop section navigation panel collapses/expands and jumps to Section 02
  const desktopNav = page.getByRole("navigation", { name: "Topic sections navigation" });
  await expect(desktopNav.locator("a[href*='/topic-01-sql-database-fundamentals/']")).toHaveCount(
    5,
  );
  await page.getByRole("button", { name: "Collapse section navigation" }).click();
  await expect(desktopNav).toBeHidden();
  await page.getByRole("button", { name: "Expand section navigation" }).click();
  await expect(desktopNav).toBeVisible();

  // 7. Next Section navigation & browser Back/Forward
  await page.getByRole("link", { name: /Next Section · 02/i }).click();
  await expect(page).toHaveURL(
    /\/technologies\/sql\/topic-01-sql-database-fundamentals\/understanding-data$/,
  );
  await page.goBack();
  await expect(page).toHaveURL(
    /\/technologies\/sql\/topic-01-sql-database-fundamentals\/introduction-to-sql$/,
  );
  await page.goForward();
  await expect(page).toHaveURL(
    /\/technologies\/sql\/topic-01-sql-database-fundamentals\/understanding-data$/,
  );

  // 8. Return to Topic Overview -> Continue Learning points to active incomplete Section 02
  await page.getByRole("link", { name: /Return to Topic 01 Overview/i }).click();
  await expect(page).toHaveURL(/\/technologies\/sql\/topic-01-sql-database-fundamentals$/);
  await expect(page.getByText("1 of 5 sections completed")).toBeVisible();
  await expect(page.getByRole("link", { name: /Continue: Section 02/i })).toHaveAttribute(
    "href",
    "/technologies/sql/topic-01-sql-database-fundamentals/understanding-data",
  );

  // 9. Last section of Topic 04 links to Next Topic 05 Overview
  await page.goto(
    "/technologies/sql/topic-04-oracle-character-large-object-data-types/large-object-data-types",
  );
  await page.getByRole("link", { name: /Next Topic · Topic 05/i }).click();
  await expect(page).toHaveURL(/\/technologies\/sql\/topic-05-oracle-date-numeric-data-types$/);

  // 10. Mobile (375px): expandable "On this topic" dropdown + auto-close + Escape
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(
    "/technologies/sql/topic-04-oracle-character-large-object-data-types/char-data-type",
  );
  const mobileToggle = page.getByRole("button", { name: /On this topic/i });
  await expect(mobileToggle).toBeVisible();
  await mobileToggle.click();

  const mobilePanel = page.getByRole("navigation", { name: "Mobile topic sections" });
  await expect(mobilePanel).toBeVisible();
  await mobilePanel.getByRole("link", { name: /04\s*CHAR vs VARCHAR2/i }).click();
  await expect(page).toHaveURL(
    /\/technologies\/sql\/topic-04-oracle-character-large-object-data-types\/char-vs-varchar2$/,
  );
  await expect(mobilePanel).toBeHidden();

  await mobileToggle.focus();
  await page.keyboard.press("Enter");
  await expect(mobilePanel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(mobilePanel).toBeHidden();

  // 11. Sections 02, 03, 04, and 05 interactive components end-to-end verification
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(
    "/technologies/sql/topic-01-sql-database-fundamentals/understanding-data",
  );
  await page.getByRole("button", { name: /Reveal Labels & Context/i }).click();
  await expect(page.getByText(/Structured Table \+ Context \(Information\)/i)).toBeVisible();

  await page.goto(
    "/technologies/sql/topic-01-sql-database-fundamentals/entity-attribute-and-data",
  );
  await page.getByRole("button", { name: "Bike Entity" }).click();
  await expect(page.getByText(/Yamaha RX100/).first()).toBeVisible();

  await page.goto(
    "/technologies/sql/topic-01-sql-database-fundamentals/introduction-to-database",
  );
  await page.getByRole("tab", { name: "Courses" }).click();
  await expect(page.getByText(/Database Management Systems/).first()).toBeVisible();

  await page.goto(
    "/technologies/sql/topic-01-sql-database-fundamentals/crud-operations",
  );
  await expect(page.getByRole("heading", { level: 1 })).toContainText("CRUD Operations");
  await page.getByRole("button", { name: "Add Student" }).click();
  await expect(page.getByText(/Current `students` Table \(4 rows\)/i)).toBeVisible();
  await page.getByRole("tab", { name: "DELETE" }).click();
  await page.getByRole("button", { name: "Delete Student" }).click();
  await page.getByRole("button", { name: /Confirm Delete/i }).click();
  await expect(page.getByText(/Current `students` Table \(3 rows\)/i)).toBeVisible();
  await page.getByRole("button", { name: "Reset Dataset" }).click();
  await expect(page.getByText(/Current `students` Table \(3 rows\)/i)).toBeVisible();

  expect(consoleErrors).toEqual([]);
});

test("Topic 02 DBMS & RDBMS sections, interactive visualizers, 3 modes, and Topic 01/03 navigation work end-to-end", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`[${page.url()}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => consoleErrors.push(`[${page.url()}] ${String(err)}`));

  // 1. Topic 02 overview page shows 4 sections & navigates from/to Topic 01 and Section 01
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/technologies/sql/topic-02-database-management-systems");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Database Management Systems",
  );
  await expect(page.getByRole("link", { name: /Introduction to DBMS/i }).first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Features and Responsibilities of DBMS/i }).first(),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Types of DBMS/i }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Introduction to RDBMS/i }).first()).toBeVisible();

  // 2. Section 01: Architecture explorer + mode persistence + knowledge checkpoint
  await page.goto(
    "/technologies/sql/topic-02-database-management-systems/introduction-to-dbms",
  );
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Introduction to DBMS");
  await page.getByRole("button", { name: "Step Next" }).click();
  await expect(
    page.getByText(/Management Layer \(e\.g\., Oracle, PostgreSQL, MySQL\)/i),
  ).toBeVisible();

  await page.getByRole("tab", { name: "Revise for Exams" }).click();
  await expect(page.getByText(/Exam Revision — Section 01: Introduction to DBMS/i)).toBeVisible();
  await page.getByRole("tab", { name: "Interview Preparation" }).click();
  await expect(
    page.getByText(/Interview Preparation — Section 01: Introduction to DBMS/i),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Understand Completely" }).click();

  // 3. Section 02: Role simulator & concurrency demo
  await page.goto(
    "/technologies/sql/topic-02-database-management-systems/features-and-responsibilities-of-dbms",
  );
  await page.getByRole("tab", { name: "Student" }).click();
  await expect(page.getByText(/rahul_101@college\.edu/)).toBeVisible();
  await page.getByRole("tab", { name: "With DBMS Concurrency Control" }).click();
  await expect(page.getByText(/Final Balance Stored: ₹2,000/i)).toBeVisible();

  // 4. Section 03: Hierarchical, Network & 4-Model comparison
  await page.goto("/technologies/sql/topic-02-database-management-systems/types-of-dbms");
  await page.getByRole("button", { name: "Employee C" }).click();
  await expect(page.getByText(/Selected Node: Employee C/i)).toBeVisible();
  await page.getByRole("button", { name: /Priya/i }).click();
  await expect(page.getByText(/sql & networks/i)).toBeVisible();
  await page.getByRole("tab", { name: /Object-Oriented DBMS/i }).click();
  await expect(page.getByText(/CAD\/CAM engineering designs/i)).toBeVisible();

  // 5. Section 04: Table explorer, 1NF atomic rows, Two-table relationship, Metadata & Next Topic link
  await page.goto(
    "/technologies/sql/topic-02-database-management-systems/introduction-to-rdbms",
  );
  await page.getByRole("tab", { name: "After (Atomic / 1NF Intro)" }).click();
  await expect(page.getByText(/every PH_NO cell holds a single atomic value/i)).toBeVisible();
  await page.getByRole("button", { name: "BRANCH_ID = 20" }).click();
  await expect(page.getByText(/B \(SID 2\)/i)).toBeVisible();
  await page.getByRole("tab", { name: "Database Data Dictionary" }).click();
  await expect(
    page.getByText(/Database Catalog \/ Data Dictionary Metadata \(Conceptual Sample\)/i),
  ).toBeVisible();

  await page.getByRole("tab", { name: "Revise for Exams" }).click();
  await expect(page.getByText(/Section 04 Revision Quiz/i)).toBeVisible();
  await page.getByRole("tab", { name: "Interview Preparation" }).click();
  await expect(page.getByText(/What is the difference between DBMS and RDBMS\?/i)).toBeVisible();
  await page.getByRole("tab", { name: "Understand Completely" }).click();

  const nextTopicLink = page.getByRole("link", {
    name: /Next Topic · Topic 03/i,
  });
  await expect(nextTopicLink).toBeVisible();
  await nextTopicLink.click();
  await page.waitForURL(/\/technologies\/sql\/topic-03-relational-database-concepts$/);

  expect(consoleErrors).toEqual([]);
});

test("Topic 03 Relational Database Concepts sections, visualizers, 3 modes, final assessment, and Topic 02/04 navigation work end-to-end", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`[${page.url()}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => consoleErrors.push(`[${page.url()}] ${String(err)}`));

  // 1. Topic 03 overview shows all 5 sections with 28m total duration
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/technologies/sql/topic-03-relational-database-concepts");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Relational Database Concepts",
  );
  await expect(
    page.getByRole("link", { name: /Relational Model and E\. F\. Codd/i }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Tables, Rows, Columns and Cells/i }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Atomic Values and Multiple Tables/i }).first(),
  ).toBeVisible();
  const sec04Link = page
    .locator("a[href='/technologies/sql/topic-03-relational-database-concepts/metadata']")
    .first();
  await expect(sec04Link).toBeVisible();
  await expect(sec04Link).toContainText("Metadata");
  await expect(
    page.getByRole("link", { name: /Data Types and Constraints/i }).first(),
  ).toBeVisible();

  // 2. Section 01: Relational model diagram & 3 learning modes
  await page.goto(
    "/technologies/sql/topic-03-relational-database-concepts/relational-model-and-e-f-codd",
  );
  await page.getByRole("button", { name: "Relationship (Key Link)" }).click();
  await expect(page.getByText(/STUDENT\.BRANCH_ID -> BRANCH\.BRANCH_ID/i).first()).toBeVisible();
  await page.getByRole("tab", { name: "Revise for Exams" }).click();
  await expect(page.getByText(/Exam Revision — Section 01: Relational Model/i)).toBeVisible();
  await page.getByRole("tab", { name: "Interview Preparation" }).click();
  await expect(
    page.getByText(/Interview Preparation — Section 01: Relational Model/i),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Understand Completely" }).click();

  // 3. Section 02: Table Anatomy Explorer
  await page.goto(
    "/technologies/sql/topic-03-relational-database-concepts/tables-rows-columns-and-cells",
  );
  await page.getByRole("tab", { name: "Individual Cell" }).click();
  await page.getByRole("button", { name: "Row 2 (SID=2)" }).click();
  await expect(page.getByText(/Selected Cell/i)).toBeVisible();

  // 4. Section 03: Atomic transformation & multi-table explorer
  await page.goto(
    "/technologies/sql/topic-03-relational-database-concepts/atomic-values-and-multiple-tables",
  );
  await page.getByRole("button", { name: "Transform" }).click();
  await expect(page.getByText(/Transformed to Atomic Rows \(1NF Step\):/i)).toBeVisible();
  await page.getByRole("button", { name: /Student SID 2 \(B\)/i }).click();
  await page.getByRole("tab", { name: "Deletion Anomaly" }).click();
  await expect(
    page.getByText(/Deleting student SID=2 removes the only stored fact/i),
  ).toBeVisible();

  // 5. Section 04: Photo Metadata & Simulated Catalog Inspector
  await page.goto("/technologies/sql/topic-03-relational-database-concepts/metadata");
  await page.getByRole("button", { name: /Resolution/i }).click();
  await expect(page.getByText(/width-by-height pixel dimensions/i)).toBeVisible();
  await page.getByRole("tab", { name: "BRANCH" }).click();
  await page.getByRole("button", { name: /BRANCH_NAME/i }).click();
  await expect(page.getByText(/Department \/ branch short name/i)).toBeVisible();

  // 6. Section 05: Data Validation Lab + 10-question assessment + Next Topic 04 link
  await page.goto(
    "/technologies/sql/topic-03-relational-database-concepts/data-types-and-constraints",
  );
  await page.getByRole("button", { name: "AGE Below 18" }).click();
  await expect(page.getByText(/Constraint: AGE -> CHECK \(AGE >= 18\)/i)).toBeVisible();
  await page.getByRole("button", { name: "Try Valid Student" }).click();
  await expect(page.getByText(/Simulated `STUDENT` Table \(3 rows\)/i)).toBeVisible();
  await page.getByRole("button", { name: "Reset Lab" }).click();
  await expect(page.getByText(/Simulated `STUDENT` Table \(2 rows\)/i)).toBeVisible();
  await expect(
    page.getByText(/Topic 03 Final Assessment \(10 Mixed Questions\)/i),
  ).toBeVisible();

  const nextTopic04 = page.getByRole("link", { name: /Next Topic · Topic 04/i });
  await expect(nextTopic04).toBeVisible();
  await nextTopic04.click();
  await page.waitForURL(
    /\/technologies\/sql\/topic-04-oracle-character-large-object-data-types$/,
  );

  expect(consoleErrors).toEqual([]);
});

test("unknown topic or section URLs render 404 not-found page", async ({ page }) => {
  const badTopicResp = await page.goto("/technologies/sql/non-existent-topic");
  expect(badTopicResp?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "We couldn't find that lesson or page",
  );

  const badSectionResp = await page.goto(
    "/technologies/sql/topic-01-sql-database-fundamentals/non-existent-section",
  );
  expect(badSectionResp?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "We couldn't find that lesson or page",
  );
});

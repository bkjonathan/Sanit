import { expect, type Page, test } from "@playwright/test";
import caching from "../src/content/lessons/scaling/caching";
import type { Locale } from "../src/lib/i18n/config";
import { en } from "../src/lib/i18n/dictionaries/en";
import { my } from "../src/lib/i18n/dictionaries/my";
import { interpolate } from "../src/lib/i18n/format";

const dicts = { en, my };
const total = caching.steps.length;

/**
 * The theme button's label gains the current choice ("Theme: System") only
 * once React has hydrated, so it doubles as a "the page is interactive" signal.
 */
async function waitForHydration(page: Page, locale: Locale) {
  const t = dicts[locale].theme;
  await expect(
    page.getByRole("button", { name: `${t.label}: `, exact: false }),
  ).toBeVisible();
}

/**
 * The step card shows step `n` (1-based) of Caching in `locale`. Next keeps
 * recently visited routes in the DOM, hidden, so only the visible card counts.
 */
async function expectStep(page: Page, locale: Locale, n: number) {
  await expect(page).toHaveURL(`/${locale}/lessons/caching/${n}`);
  const card = page.getByRole("region", {
    name: caching.steps[n - 1].title[locale],
    exact: true,
  });
  await expect(card).toBeVisible();
  await expect(card).toContainText(
    interpolate(dicts[locale].lesson.stepOf, { n, total }, locale),
  );
}

/** Hidden routes stay in the DOM, so a fixed id would appear twice. */
async function expectUniqueIds(page: Page) {
  const duplicates = await page.evaluate(() => {
    const seen = new Set<string>();
    const dup = new Set<string>();
    for (const el of document.querySelectorAll("[id]")) {
      if (seen.has(el.id)) dup.add(el.id);
      seen.add(el.id);
    }
    return [...dup];
  });
  expect(duplicates).toEqual([]);
}

test("home renders in English and Myanmar", async ({ page }) => {
  for (const locale of ["en", "my"] as const) {
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      dicts[locale].meta.siteName,
    );
    await expect(page.getByText(dicts[locale].home.tagline)).toBeVisible();
  }
  await expectUniqueIds(page);
});

test("step through Caching by keyboard, switching theme and language midway", async ({
  page,
}) => {
  await page.goto("/en");
  await waitForHydration(page, "en");
  await page.locator('main a[href="/en/lessons/caching/1"]').first().click();
  await expectStep(page, "en", 1);
  await waitForHydration(page, "en");

  const midway = Math.ceil(total / 2);
  for (let n = 2; n <= midway; n++) {
    await page.keyboard.press("ArrowRight");
    await expectStep(page, "en", n);
  }

  // Theme: pick Night from the menu; the page restyles without a reload.
  const html = page.locator("html");
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const before = await background();
  await page
    .getByRole("button", { name: `${en.theme.label}: `, exact: false })
    .click();
  await page.getByRole("menuitemradio", { name: en.theme.names.night }).click();
  await expect(html).toHaveAttribute("data-theme", "night");
  expect(await background()).not.toBe(before);
  await expectStep(page, "en", midway);

  // Language: the same step opens in Myanmar, and the theme is kept.
  await page
    .getByRole("navigation", { name: en.locale.label })
    .getByRole("link", { name: my.locale.self })
    .click();
  await expectStep(page, "my", midway);
  await expect(html).toHaveAttribute("lang", "my");
  await expect(html).toHaveAttribute("data-theme", "night");
  await waitForHydration(page, "my");
  await expectUniqueIds(page);

  for (let n = midway + 1; n <= total; n++) {
    await page.keyboard.press("ArrowRight");
    await expectStep(page, "my", n);
  }

  // Last step: no "Next" button, and → goes nowhere. ← still goes back.
  await expect(
    page.getByRole("button", {
      name: interpolate(my.lesson.next, { step: "" }, "my").trim(),
      exact: false,
    }),
  ).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expectStep(page, "my", total);
  await page.keyboard.press("ArrowLeft");
  await expectStep(page, "my", total - 1);

  // A refresh keeps the step, the language and the theme.
  await page.reload();
  await expectStep(page, "my", total - 1);
  await expect(html).toHaveAttribute("data-theme", "night");
});

test("answer the practice questions on the last step and keep the best score", async ({
  page,
}) => {
  const questions = caching.practice ?? [];
  expect(questions.length).toBeGreaterThan(0);
  await page.goto(`/en/lessons/caching/${total}`);
  await waitForHydration(page, "en");

  const quiz = page.getByRole("region", { name: en.practice.title });
  for (const [i, q] of questions.entries()) {
    const group = quiz.getByRole("group", {
      name: `${interpolate(en.practice.question, { n: i + 1 }, "en")}: ${q.prompt.en}`,
    });
    await group
      .getByRole("radio", { name: q.choices[q.answer]?.en ?? "" })
      .check();
    await expect(group.getByText(q.why.en)).toBeVisible();
  }
  const score = interpolate(
    en.practice.score,
    { n: questions.length, total: questions.length },
    "en",
  );
  await expect(quiz.getByText(score)).toBeVisible();

  await page.reload();
  await expect(
    page
      .getByRole("region", { name: en.practice.title })
      .getByText(
        interpolate(
          en.practice.best,
          { n: questions.length, total: questions.length },
          "en",
        ),
      ),
  ).toBeVisible();
});

test("open a section cheatsheet from home; print hides the site chrome", async ({
  page,
}) => {
  await page.goto("/en");
  const section = page.getByRole("region", { name: /Data & Storage/ });
  await section.getByRole("link", { name: en.cheatsheet.link }).click();
  await expect(page).toHaveURL("/en/cheatsheets/data-storage");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    interpolate(
      en.cheatsheet.sectionTitle,
      { section: en.course.sections["data-storage"] },
      "en",
    ),
  );
  await expect(
    page.getByRole("heading", { level: 2, name: "Consistent Hashing" }),
  ).toBeVisible();
  await expectUniqueIds(page);

  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(
    page.getByRole("button", { name: en.cheatsheet.print }),
  ).toBeHidden();
});

test("design lab: load breaks a single server, parts fix it, nodes move by keyboard", async ({
  page,
}) => {
  await page.goto("/en/lab");
  await waitForHydration(page, "en");
  await expect(page.getByText(en.lab.healthy)).toBeVisible();

  await page.getByRole("slider", { name: en.lab.traffic }).fill("7");
  await expect(page.getByText(/is overloaded at/)).toBeVisible();

  for (const part of ["lb", "cache", "queue"] as const) {
    await page.getByRole("checkbox", { name: en.lab.toggles[part] }).check();
  }
  await page.getByText("3", { exact: true }).click();
  await expect(page.getByText(/is overloaded at/)).toHaveCount(0);

  const handle = page.getByRole("button", {
    name: interpolate(en.lab.move, { node: en.scene.nodes.db }, "en"),
  });
  const before = await handle.getAttribute("style");
  await handle.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(handle).not.toHaveAttribute("style", before ?? "");
  await expectUniqueIds(page);
});

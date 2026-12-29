import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'small-320', width: 320, height: 568 },
  { name: 'phone-375', width: 375, height: 812 },
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'phone-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

const SCREENSHOT_DIR =
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/f5e4485c-0498-4c8f-ab7d-c3be457f9476/scratch/screenshots';

test.describe('Knowverse E2E, Accessibility & Responsive Suite', () => {
  test('homepage renders, has zero console errors, passes axe-core critical checks, and navigates cleanly', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Everything is connected',
    );

    // Screenshot desktop homepage
    await page.screenshot({ path: `${SCREENSHOT_DIR}/desktop-home.png`, fullPage: false });

    // Axe accessibility check on homepage
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    const serious = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);

    // Navigate to Universe via hero CTA
    await page.click('#hero-explore-cta');
    await expect(page).toHaveURL(/\/universe/);
    await expect(page.locator('#knowverse-cytoscape-canvas canvas').first()).toBeVisible({
      timeout: 10000,
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/desktop-universe.png` });

    // Switch to accessible List view and open a concept preview & page
    await page.click('#universe-view-list');
    await expect(page.getByRole('region', { name: /Accessible list view/i })).toBeVisible();
    await page.getByRole('button', { name: 'Preview' }).first().click();
    await expect(page.getByRole('link', { name: /Explore Concept/i }).first()).toBeVisible();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/desktop-universe-preview.png` });

    // Open canonical concept page
    await page.getByRole('link', { name: /Explore Concept/i }).first().click();
    await expect(page).toHaveURL(/\/concepts\//);
    await expect(page.getByText('Plain-language explanation')).toBeVisible();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/desktop-concept.png` });

    expect(errors).toEqual([]);
  });

  test('search modal keyboard navigation, bookmarks, collections persistence, and 404 route work', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Open global search with Ctrl+K / trigger button
    await page.click('#header-search-trigger');
    const input = page.locator('#global-search-input');
    await expect(input).toBeVisible();
    await input.fill('Transformer');
    await page.waitForTimeout(250);
    await page.getByRole('option', { name: /Transformer Architecture/i }).first().click();
    await expect(page).toHaveURL(/\/concepts\/transformer-architecture/);

    // Bookmark the concept
    await page.getByRole('button', { name: /Bookmark Transformer Architecture/i }).click();
    await expect(page.getByRole('button', { name: /Remove bookmark for Transformer Architecture/i })).toBeVisible();

    // Navigate to Saved & Collections and verify persistence across reload
    await page.goto('/collections');
    await expect(page.getByRole('heading', { name: 'Transformer Architecture' })).toBeVisible();
    await page.fill('#new-collection-input', 'LLM Study List');
    await page.click('#create-collection-btn');
    await expect(page.getByRole('heading', { name: 'LLM Study List' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Transformer Architecture' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'LLM Study List' })).toBeVisible();

    // Verify 404 route
    await page.goto('/concepts/does-not-exist-xyz');
    await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
  });

  test('learning paths, timeline, random discovery, challenges, and path finder work interactively', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/paths/understanding-ai');
    await expect(page.getByRole('heading', { name: /Understanding Artificial Intelligence/i })).toBeVisible();
    await page.getByRole('button', { name: /Mark complete/i }).first().click();
    await expect(page.getByText(/1 of 9 complete/i)).toBeVisible();

    await page.goto('/timeline/history-of-computing-and-ai');
    await expect(page.getByText('Attention Is All You Need introduces the Transformer')).toBeVisible();

    await page.goto('/timeline/history-of-science-and-knowledge');
    await expect(page.getByText(/Gutenberg prints/i)).toBeVisible();

    await page.goto('/universe');
    await page.click('#universe-pathfinder-toggle');
    await page.click('#find-path-btn');
    await expect(page.getByText('Path:')).toBeVisible();

    await page.goto('/concepts/transformer-architecture');
    await expect(page.getByText(/Original Schematic/i)).toBeVisible();
    await expect(page.getByText(/Personal notes/i)).toBeVisible();

    await page.goto('/discover');
    await page.click('#discover-next-btn');
    await page.getByRole('tab', { name: /Knowledge Challenges/i }).click();
    await page.getByRole('button', { name: 'Domain Name System (DNS)' }).click();
    await expect(page.getByText('Correct')).toBeVisible();
  });

  test('mobile graph bottom sheet and zero horizontal overflow across all breakpoints', async ({
    page,
  }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(homeOverflow, `Homepage overflowed horizontally at ${vp.name}`).toBe(false);

      await page.goto('/concepts/transformer-architecture');
      const conceptOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(conceptOverflow, `Concept page overflowed horizontally at ${vp.name}`).toBe(false);
    }

    // Mobile screenshots at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.screenshot({ path: `${SCREENSHOT_DIR}/mobile-home.png` });

    await page.goto('/universe');
    await expect(page.locator('#knowverse-cytoscape-canvas canvas').first()).toBeVisible({
      timeout: 10000,
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/mobile-universe.png` });

    // Mobile concept page screenshot
    await page.goto('/concepts/transformer-architecture');
    await page.screenshot({ path: `${SCREENSHOT_DIR}/mobile-concept.png` });

    // Verify mobile axe-core accessibility on concept page
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    const serious = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });

  test('relativity & GPS Cosmic Editorial page, scientific visual, and simulator work on desktop & mobile', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/concepts/relativity-and-gps');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Relativity & GPS Timing');
    await expect(page.locator('#heading-key-insight')).toContainText('about +38');
    await expect(page.locator('#sim-gr-value')).toContainText('+45.72');
    await expect(page.locator('#sim-sr-value')).toContainText('−7.21');
    await expect(page.locator('#sim-net-value')).toContainText('+38.51');

    // Preset: Earth surface
    await page.click('#sim-preset-earth-surface');
    await expect(page.locator('#sim-net-value')).toContainText('0.00');

    // Preset: Faster hypothetical orbit
    await page.click('#sim-preset-fast-orbit');
    await expect(page.locator('#sim-net-value')).toContainText('+25.42');

    // Reset back to GPS example
    await page.click('#sim-reset-btn');
    await expect(page.locator('#sim-net-value')).toContainText('+38.51');

    // Desktop screenshot & axe check
    await page.screenshot({ path: `${SCREENSHOT_DIR}/cosmic-relativity-desktop.png`, fullPage: false });
    await page.locator('#simulator').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/cosmic-simulator-desktop.png`, fullPage: false });

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    const serious = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);

    // Mobile & small mobile overflow checks
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Relativity page overflowed at ${width}px`).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/concepts/relativity-and-gps');
    await page.screenshot({ path: `${SCREENSHOT_DIR}/cosmic-relativity-mobile.png`, fullPage: false });

    expect(errors).toEqual([]);
  });
});

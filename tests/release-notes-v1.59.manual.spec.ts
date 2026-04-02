import { test } from '@playwright/test';

test.describe('Playwright v1.59 manual and CLI demos', () => {
  test.skip('Dashboard can observe bound browsers and test sessions', async () => {
    // Manual demo:
    // PLAYWRIGHT_DASHBOARD=1 npx playwright test
    // playwright-cli show
  });

  test.skip('CLI debugger can attach with --debug=cli', async () => {
    // Manual demo:
    // npx playwright test --debug=cli
    // playwright-cli attach <session-id>
    // playwright-cli --session <session-id> step-over
  });

  test.skip('CLI trace analysis can inspect trace.zip from the terminal', async () => {
    // Manual demo:
    // npx playwright trace open test-results/<test-name>/trace.zip
    // npx playwright trace actions --grep expect
    // npx playwright trace action 9
    // npx playwright trace snapshot 9 --name after
  });

  test.skip('page.pickLocator and page.cancelPickLocator are interactive by design', async ({ page }) => {
    await page.goto('data:text/html,<button data-testid="pick-me">Pick me</button>');

    const locatorPromise = page.pickLocator();
    await page.waitForTimeout(200);
    await page.cancelPickLocator();

    await locatorPromise;
  });

  test.skip('trace mode retain-on-failure-and-retries is best shown in a flaky or intentionally failing test', async ({}, testInfo) => {
    testInfo.annotations.push({
      type: 'demo',
      description: 'Set test.use({ trace: "retain-on-failure-and-retries" }) together with retries to compare trace runs.',
    });
  });
});

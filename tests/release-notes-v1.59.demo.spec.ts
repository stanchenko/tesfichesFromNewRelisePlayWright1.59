import { mkdtemp, readdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { chromium, expect, test, type Page } from '@playwright/test';

const APP_ORIGIN = 'https://release-notes.playwright.local';

async function expectFileToExist(filePath: string) {
  const fileStat = await stat(filePath);
  expect(fileStat.size).toBeGreaterThan(0);
}

async function makeTempDir(prefix: string) {
  return mkdtemp(path.join(tmpdir(), prefix));
}

async function setupDemoRoutes(page: Page) {
  await page.route(`${APP_ORIGIN}/**`, async route => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/data') {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, source: 'fallback-route' }),
      });
      return;
    }

    if (url.pathname === '/download.txt') {
      await route.fulfill({
        status: 200,
        headers: {
          'content-disposition': 'attachment; filename="release-notes.txt"',
          'content-type': 'text/plain',
        },
        body: 'download created via artifactsDir demo',
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: `<!doctype html>
        <html>
          <body>
            <main>
              <h1>Playwright 1.59 demos</h1>
              <button id="save-button" data-testid="save-cta">Save changes</button>
              <input id="name" aria-label="Name" />
              <a id="download-link" href="${APP_ORIGIN}/download.txt" download>Download</a>
              <ul aria-label="Links">
                <li><a href="/docs">Docs</a></li>
                <li><a href="/api">API</a></li>
              </ul>
            </main>
          </body>
        </html>`,
    });
  });
}

test.describe('Playwright v1.59 automated feature demos', () => {
  test('page.screencast.start/stop records a video', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const videoPath = testInfo.outputPath('screencast-start-stop.webm');
    await page.setContent('<button id="record-target">Record me</button>');

    await page.screencast.start({
      path: videoPath,
      size: { width: 800, height: 600 },
    });
    await page.click('#record-target');
    await page.screencast.stop();

    await expectFileToExist(videoPath);
  });

  test('page.screencast.start can stream real-time JPEG frames', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const frameSizes: number[] = [];
    await page.setViewportSize({ width: 800, height: 600 });
    await page.setContent('<div style="width: 100%; height: 100%; background: linear-gradient(90deg, red, blue);"></div>');

    await page.screencast.start({
      onFrame: ({ data }) => frameSizes.push(data.length),
      size: { width: 640, height: 360 },
      quality: 70,
    });
    await page.waitForTimeout(350);
    await page.screencast.stop();

    expect(frameSizes.length).toBeGreaterThan(0);
    expect(frameSizes.every(size => size > 100)).toBe(true);
  });

  test('page.screencast.showActions annotates interactions', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const videoPath = testInfo.outputPath('screencast-actions.webm');
    await page.setContent(`
      <label>
        Name
        <input id="name-input" />
      </label>
      <button id="submit-button">Submit</button>
    `);

    await page.screencast.start({ path: videoPath, size: { width: 900, height: 700 } });
    await using actions = await page.screencast.showActions({
      position: 'bottom-right',
      duration: 150,
      fontSize: 20,
    });
    await page.getByLabel('Name').fill('Playwright 1.59');
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.screencast.hideActions();
    void actions;
    await page.screencast.stop();

    await expectFileToExist(videoPath);
  });

  test('page.screencast.showChapter adds narration cards', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const videoPath = testInfo.outputPath('screencast-chapter.webm');
    await page.setContent('<h1>Release note chapter demo</h1>');

    await page.screencast.start({ path: videoPath, size: { width: 800, height: 600 } });
    await page.screencast.showChapter('Chapter 1', {
      description: 'Show the new narration overlay API',
      duration: 300,
    });
    await page.waitForTimeout(400);
    await page.screencast.stop();

    await expectFileToExist(videoPath);
  });

  test('page.screencast.showOverlay/showOverlays/hideOverlays manages custom overlays', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const videoPath = testInfo.outputPath('screencast-overlays.webm');
    await page.setContent('<h1>Overlay demo</h1>');

    await page.screencast.start({ path: videoPath, size: { width: 800, height: 600 } });
    await using overlay = await page.screencast.showOverlay(
      '<div style="padding: 12px; color: white; background: rgba(0, 0, 0, 0.75)">Recording</div>',
    );
    await page.waitForTimeout(150);
    await page.screencast.hideOverlays();
    await page.waitForTimeout(150);
    await page.screencast.showOverlays();
    await page.waitForTimeout(150);
    void overlay;
    await page.screencast.stop();

    await expectFileToExist(videoPath);
  });

  test('agentic video receipts combine recording, chapters and action annotations', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const videoPath = testInfo.outputPath('agentic-video-receipt.webm');
    await page.setContent(`
      <label for="coupon">Coupon</label>
      <input id="coupon" />
      <button id="apply">Apply coupon</button>
      <div class="discount">No discount</div>
      <script>
        document.querySelector('#apply').addEventListener('click', () => {
          document.querySelector('.discount').textContent = '20% discount applied';
        });
      </script>
    `);

    await page.screencast.start({ path: videoPath, size: { width: 1024, height: 768 } });
    await using actions = await page.screencast.showActions({ position: 'top-right' });
    await page.screencast.showChapter('Verifying coupon flow', {
      description: 'Replay the discount behaviour as a video receipt.',
      duration: 500,
    });
    await page.locator('#coupon').fill('SAVE20');
    await page.locator('#apply').click();
    await expect(page.locator('.discount')).toContainText('20%');
    await page.screencast.showChapter('Done', {
      description: 'Coupon applied and reflected in the UI.',
      duration: 300,
    });
    void actions;
    await page.screencast.stop();

    await expectFileToExist(videoPath);
  });

  test('browser.bind/browser.unbind exposes a launched browser endpoint', async ({ browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const browser = await chromium.launch();
    try {
      const { endpoint } = await browser.bind('release-notes-demo', {
        workspaceDir: testInfo.outputDir,
        metadata: { release: '1.59.0' },
      });

      expect(endpoint.length).toBeGreaterThan(0);

      const attachedBrowser = await chromium.connect(endpoint);
      const attachedContext = await attachedBrowser.newContext();
      const attachedPage = await attachedContext.newPage();
      await attachedPage.goto('data:text/html,<title>bound browser</title>');
      await expect(attachedPage).toHaveTitle('bound browser');
      await attachedBrowser.close();

      await browser.unbind();
      await expect(chromium.connect(endpoint)).rejects.toThrow();
    } finally {
      await browser.close();
    }
  });

  test('await using cleans up routes and init scripts automatically', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await setupDemoRoutes(page);

    {
      await using route = await page.route(`${APP_ORIGIN}/api/data`, async route => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, source: 'disposable-route' }),
        });
      });
      await using script = await page.addInitScript(() => {
        (window as typeof window & { __releaseFlag?: string }).__releaseFlag = 'enabled';
      });

      await page.goto(`${APP_ORIGIN}/app.html`);
      const result = await page.evaluate(async () => {
        const response = await fetch('/api/data');
        return {
          flag: (window as typeof window & { __releaseFlag?: string }).__releaseFlag,
          payload: await response.json(),
          status: response.status,
        };
      });

      expect(result).toEqual({
        flag: 'enabled',
        payload: { ok: true, source: 'disposable-route' },
        status: 200,
      });
      void route;
      void script;
    }

    await page.goto(`${APP_ORIGIN}/after-disposal.html`);
    const afterDisposal = await page.evaluate(async () => {
      const response = await fetch('/api/data');
      return {
        flag: (window as typeof window & { __releaseFlag?: string }).__releaseFlag,
        payload: await response.json(),
        status: response.status,
      };
    });

    expect(afterDisposal).toEqual({
      flag: undefined,
      payload: { ok: false, source: 'fallback-route' },
      status: 404,
    });
  });

  test('page.ariaSnapshot captures the page accessibility tree', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await page.setContent(`
      <main>
        <h1>Docs</h1>
        <ul aria-label="Links">
          <li><a href="/guides">Guides</a></li>
          <li><a href="/api">API</a></li>
        </ul>
      </main>
    `);

    const snapshot = await page.ariaSnapshot();
    expect(snapshot).toContain('main');
    expect(snapshot).toContain('heading "Docs"');
    expect(snapshot).toContain('list "Links"');
  });

  test('locator.ariaSnapshot supports depth and ai mode', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await page.setContent(`
      <ul aria-label="Links">
        <li><a href="/guides">Guides</a></li>
        <li><a href="/api">API</a></li>
      </ul>
    `);

    const list = page.getByRole('list', { name: 'Links' });
    const shallowSnapshot = await list.ariaSnapshot({ depth: 1 });
    const aiSnapshot = await list.ariaSnapshot({ mode: 'ai' });

    expect(shallowSnapshot).toContain('listitem');
    expect(shallowSnapshot).not.toContain('link "Guides"');
    expect(aiSnapshot).toContain('[ref=');
  });

  test('locator.normalize rewrites implementation selectors to resilient locators', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await page.setContent('<button id="save-button" data-testid="save-cta">Save changes</button>');

    const normalized = await page.locator('#save-button').normalize();
    await expect(normalized).toHaveText('Save changes');
    expect(normalized.toString()).toContain('getByTestId');
  });

  test('browserContext.setStorageState replaces cookies, localStorage and IndexedDB state', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await setupDemoRoutes(page);
    await page.goto(`${APP_ORIGIN}/storage-state.html`);

    await page.evaluate(async () => {
      localStorage.setItem('legacy-token', 'old-value');
      document.cookie = 'legacy-cookie=1; path=/';

      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('legacy-db', 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore('items');
        };
        request.onsuccess = () => {
          request.result.close();
          resolve();
        };
        request.onerror = () => reject(request.error);
      });
    });

    await context.setStorageState({
      cookies: [
        {
          name: 'fresh-cookie',
          value: '42',
          domain: 'release-notes.playwright.local',
          path: '/',
          expires: -1,
          httpOnly: false,
          secure: true,
          sameSite: 'Lax',
        },
      ],
      origins: [
        {
          origin: APP_ORIGIN,
          localStorage: [{ name: 'session-token', value: 'new-value' }],
        },
      ],
    });

    await page.reload();

    const state = await page.evaluate(async () => ({
      cookie: document.cookie,
      storageKeys: Object.keys(localStorage),
      sessionToken: localStorage.getItem('session-token'),
      indexedDbNames: await indexedDB.databases().then(databases =>
        databases.map(database => database.name).filter(Boolean),
      ),
    }));

    expect(state.cookie).toContain('fresh-cookie=42');
    expect(state.cookie).not.toContain('legacy-cookie=1');
    expect(state.storageKeys).toEqual(['session-token']);
    expect(state.sessionToken).toBe('new-value');
    expect(state.indexedDbNames).not.toContain('legacy-db');
  });

  test('page.clearConsoleMessages and consoleMessages(filter) reset stored console output', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await setupDemoRoutes(page);
    await page.goto(`${APP_ORIGIN}/console-a.html`);
    await page.evaluate(() => console.log('before navigation'));

    const initialMessages = await page.consoleMessages();
    expect(initialMessages.some(message => message.text() === 'before navigation')).toBe(true);
    expect(initialMessages[0]?.timestamp()).toBeGreaterThan(0);

    await page.goto(`${APP_ORIGIN}/console-b.html`);
    await page.evaluate(() => console.log('after navigation'));

    const sinceNavigation = await page.consoleMessages({ filter: 'since-navigation' });
    expect(sinceNavigation.map(message => message.text())).toContain('after navigation');
    expect(sinceNavigation.map(message => message.text())).not.toContain('before navigation');

    await page.clearConsoleMessages();
    await expect(page.consoleMessages()).resolves.toEqual([]);
  });

  test('page.clearPageErrors and pageErrors(filter) reset stored page errors', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await setupDemoRoutes(page);
    await page.goto(`${APP_ORIGIN}/errors-a.html`);
    const firstErrorPromise = page.waitForEvent('pageerror');
    await page.evaluate(() => setTimeout(() => {
      throw new Error('first page error');
    }, 0));
    await firstErrorPromise;
    const firstNavigationErrors = await page.pageErrors();

    await page.goto(`${APP_ORIGIN}/errors-b.html`);
    const secondErrorPromise = page.waitForEvent('pageerror');
    await page.evaluate(() => setTimeout(() => {
      throw new Error('second page error');
    }, 0));
    await secondErrorPromise;

    const navigationErrors = await page.pageErrors({ filter: 'since-navigation' });

    expect(firstNavigationErrors.some(error => error.message.includes('first page error'))).toBe(true);
    expect(navigationErrors.some(error => error.message.includes('second page error'))).toBe(true);
    expect(navigationErrors.some(error => error.message.includes('first page error'))).toBe(false);

    await page.clearPageErrors();
    await expect(page.pageErrors()).resolves.toEqual([]);
  });

  test('browserContext.debugger can pause before the next action', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await setupDemoRoutes(page);
    await context.debugger.requestPause();
    const gotoPromise = page.goto(`${APP_ORIGIN}/debugger.html`);

    await expect
      .poll(() => context.debugger.pausedDetails()?.title ?? null)
      .not.toBeNull();

    const paused = context.debugger.pausedDetails();
    expect(paused?.title).toContain('Navigate');

    await context.debugger.resume();
    await gotoPromise;
    await expect(page.getByRole('heading', { name: 'Playwright 1.59 demos' })).toBeVisible();
  });

  test('browserContext.isClosed reflects context lifecycle', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const extraContext = await browser.newContext();
    expect(extraContext.isClosed()).toBe(false);
    await extraContext.close();
    expect(extraContext.isClosed()).toBe(true);
  });

  test('request.existingResponse returns the response when it is already available', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    let responseAlreadyAvailableOnRequest = false;
    let responseWasAvailableOnFinish = false;

    await page.route(`${APP_ORIGIN}/request-existing-response`, async route => {
      await route.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' });
    });
    page.on('request', request => {
      if (request.url() === `${APP_ORIGIN}/request-existing-response`)
        responseAlreadyAvailableOnRequest = request.existingResponse() !== null;
    });
    page.on('requestfinished', request => {
      if (request.url() === `${APP_ORIGIN}/request-existing-response`)
        responseWasAvailableOnFinish = request.existingResponse()?.status() === 200;
    });

    const response = await page.goto(`${APP_ORIGIN}/request-existing-response`);
    expect(response?.status()).toBe(200);
    expect(responseAlreadyAvailableOnRequest).toBe(false);
    expect(responseWasAvailableOnFinish).toBe(true);
  });

  test('response.httpVersion returns the negotiated protocol', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    await page.route(`${APP_ORIGIN}/http-version`, async route => {
      await route.fulfill({ status: 200, contentType: 'text/plain', body: 'protocol demo' });
    });

    const response = await page.goto(`${APP_ORIGIN}/http-version`);
    const version = await response!.httpVersion();

    expect(version).toMatch(/^HTTP\//);
  });

  test('cdpSession emits generic event and close notifications', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'CDP sessions are Chromium-only.');

    const session = await context.newCDPSession(page);
    const eventMethods = new Set<string>();
    let closed = false;

    session.on('event', event => {
      eventMethods.add(event.method);
    });
    session.on('close', () => {
      closed = true;
    });

    await session.send('Runtime.enable');
    await page.goto('data:text/html,<title>cdp demo</title>');
    await page.evaluate(() => 1 + 1);
    await page.close();

    expect(eventMethods.size).toBeGreaterThan(0);
    await expect.poll(() => closed).toBe(true);
  });

  test('tracing.start({ live: true }) writes live trace artifacts before stop()', async ({ browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const tracesDir = await makeTempDir('playwright-live-trace-');
    const browser = await chromium.launch({ tracesDir });
    try {
      const context = await browser.newContext();
      const page = await context.newPage();

      await context.tracing.start({
        live: true,
        name: 'live-release-note-demo',
        screenshots: true,
        snapshots: true,
      });
      await page.goto('data:text/html,<button id="go">Go</button>');
      await page.click('#go');

      await expect
        .poll(async () => (await readdir(tracesDir)).some(file => file.includes('live-release-note-demo')))
        .toBe(true);

      const zipPath = path.join(tracesDir, 'final-trace.zip');
      await context.tracing.stop({ path: zipPath });
      await expectFileToExist(zipPath);
      await context.close();
    } finally {
      await browser.close();
    }
  });

  test('browserType.launch({ artifactsDir }) stores recorded videos under the chosen artifact folder', async ({ browserName }) => {
    test.skip(browserName !== 'chromium', 'These demos run once in Chromium for speed and stability.');

    const artifactsDir = await makeTempDir('playwright-artifacts-');
    const browser = await chromium.launch({ artifactsDir });
    try {
      const context = await browser.newContext({
        recordVideo: {
          size: { width: 640, height: 480 },
        },
      });
      const page = await context.newPage();

      await page.goto('data:text/html,<h1>Artifacts directory demo</h1>');
      await context.close();

      const videoPath = await page.video()!.path();
      expect(videoPath).toContain(artifactsDir);
    } finally {
      await browser.close();
    }
  });
});

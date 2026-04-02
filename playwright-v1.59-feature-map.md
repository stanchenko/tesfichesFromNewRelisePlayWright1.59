# Playwright v1.59 Feature Map

1. `page.screencast.start()` / `page.screencast.stop()`
   Test: [tests/release-notes-v1.59.demo.spec.ts:66](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L66)

2. Real-time frame capture via `onFrame`
   Test: [tests/release-notes-v1.59.demo.spec.ts:82](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L82)

3. Action annotations via `page.screencast.showActions()`
   Test: [tests/release-notes-v1.59.demo.spec.ts:101](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L101)

4. Chapter overlays via `page.screencast.showChapter()`
   Test: [tests/release-notes-v1.59.demo.spec.ts:128](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L128)

5. Custom overlays via `showOverlay()`, `showOverlays()`, `hideOverlays()`
   Test: [tests/release-notes-v1.59.demo.spec.ts:145](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L145)

6. Agentic video receipts
   Test: [tests/release-notes-v1.59.demo.spec.ts:166](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L166)

7. `browser.bind()` / `browser.unbind()`
   Test: [tests/release-notes-v1.59.demo.spec.ts:201](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L201)

8. `await using` for auto-cleanup
   Test: [tests/release-notes-v1.59.demo.spec.ts:227](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L227)

9. `page.ariaSnapshot()`
   Test: [tests/release-notes-v1.59.demo.spec.ts:280](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L280)

10. `locator.ariaSnapshot()` with `depth` and `mode: 'ai'`
    Test: [tests/release-notes-v1.59.demo.spec.ts:299](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L299)

11. `locator.normalize()`
    Test: [tests/release-notes-v1.59.demo.spec.ts:318](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L318)

12. `browserContext.setStorageState()`
    Test: [tests/release-notes-v1.59.demo.spec.ts:328](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L328)

13. `page.clearConsoleMessages()` + `page.consoleMessages({ filter })` + `consoleMessage.timestamp()`
    Test: [tests/release-notes-v1.59.demo.spec.ts:390](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L390)

14. `page.clearPageErrors()` + `page.pageErrors({ filter })`
    Test: [tests/release-notes-v1.59.demo.spec.ts:412](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L412)

15. `browserContext.debugger`
    Test: [tests/release-notes-v1.59.demo.spec.ts:441](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L441)

16. `browserContext.isClosed()`
    Test: [tests/release-notes-v1.59.demo.spec.ts:460](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L460)

17. `request.existingResponse()`
    Test: [tests/release-notes-v1.59.demo.spec.ts:469](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L469)

18. `response.httpVersion()`
    Test: [tests/release-notes-v1.59.demo.spec.ts:493](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L493)

19. CDP session events: `cdpSession.on('event')` and `cdpSession.on('close')`
    Test: [tests/release-notes-v1.59.demo.spec.ts:506](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L506)

20. `tracing.start({ live: true })`
    Test: [tests/release-notes-v1.59.demo.spec.ts:529](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L529)

21. `browserType.launch({ artifactsDir })`
    Test: [tests/release-notes-v1.59.demo.spec.ts:560](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.demo.spec.ts#L560)

22. Dashboard / observability: `playwright-cli show`, `PLAYWRIGHT_DASHBOARD=1`
    Manual demo: [tests/release-notes-v1.59.manual.spec.ts:4](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.manual.spec.ts#L4)

23. CLI debugger for agents: `npx playwright test --debug=cli`
    Manual demo: [tests/release-notes-v1.59.manual.spec.ts:10](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.manual.spec.ts#L10)

24. CLI trace analysis: `npx playwright trace ...`
    Manual demo: [tests/release-notes-v1.59.manual.spec.ts:17](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.manual.spec.ts#L17)

25. `page.pickLocator()` / `page.cancelPickLocator()`
    Manual demo: [tests/release-notes-v1.59.manual.spec.ts:25](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.manual.spec.ts#L25)

26. Trace mode `'retain-on-failure-and-retries'`
    Manual demo: [tests/release-notes-v1.59.manual.spec.ts:35](/Users/nazare/Documents/PlayWrightProjects/TestProject1/tests/release-notes-v1.59.manual.spec.ts#L35)

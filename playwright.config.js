// @ts-check
const { defineConfig } = require('@playwright/test');

const COMMON_TIMEOUT = 90000;

module.exports = defineConfig({
  testDir: './tests/TestScript',
  timeout: 180 * 1000,
  expect: {
    timeout: COMMON_TIMEOUT,
  },
  reporter: [
    ['html', { open: 'never' }],
    [
      './utils/extentReport.js',
      {
        projectName: 'Team_6_RedBus',
        suiteName: 'RedBus Playwright Automation Suite',
        outputDir: 'reports/extent-report',
      },
    ],
  ],
  use: {
    headless: false,
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    actionTimeout: COMMON_TIMEOUT,
    navigationTimeout: COMMON_TIMEOUT,
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', channel: 'chrome' },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});

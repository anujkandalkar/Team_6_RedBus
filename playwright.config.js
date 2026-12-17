// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/TestScript',
  timeout: 60 * 1000,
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

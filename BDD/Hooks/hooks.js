
const {
  Before,
  After,
  setDefaultTimeout,
} = require('@cucumber/cucumber');

const { chromium, firefox, webkit } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const browsers = { chromium, firefox, webkit };
const browserName = process.env.BROWSER || 'chromium';
const browserType = browsers[browserName];

if (!browserType) {
  throw new Error(`Unsupported BROWSER "${browserName}"`);
}

setDefaultTimeout(60 * 1000);

const screenshotDir = path.resolve('reports/screenshots');
const videoDir = path.resolve('reports/videos');

fs.mkdirSync(screenshotDir, { recursive: true });
fs.mkdirSync(videoDir, { recursive: true });

Before(async function () {
  const launchOptions = {
    headless: false,
    slowMo: 100,
  };

  if (browserName === 'chromium') {
    launchOptions.channel = 'chrome';
  }

  this.browser = await browserType.launch(launchOptions);

  this.context = await this.browser.newContext({
    viewport: {
      width: 1280,
      height: 720,
    },
    recordVideo: {
      dir: videoDir,
      size: {
        width: 1280,
        height: 720,
      },
    },
  });

  this.page = await this.context.newPage();
});

After(async function (scenario) {
  try {
    if (this.page) {
      const scenarioName = scenario.pickle.name
        .replace(/[^a-zA-Z0-9]/g, '_');

      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

      const screenshotPath = path.join(
        screenshotDir,
        `${scenarioName}_${timestamp}.png`
      );

      const screenshot = await this.page.screenshot({
        path: screenshotPath,
        fullPage: false,
        animations: 'disabled',
      });

      await this.attach(screenshot, 'image/png');

      console.log(`Screenshot saved: ${screenshotPath}`);
    }
  } catch (error) {
    console.error('Screenshot error:', error);
  } finally {
    if (this.page) {
      await this.page.close();
    }

    if (this.context) {
      await this.context.close();
    }

    if (this.browser) {
      await this.browser.close();
    }
  }
});

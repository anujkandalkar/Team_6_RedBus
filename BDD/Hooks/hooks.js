const {
  Before,
  After,
  AfterStep,
  Status,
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

const COMMON_TIMEOUT = 90000;
setDefaultTimeout(180 * 1000);

function sanitizeName(value, maxLength = 80) {
  return (value || 'unknown')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, maxLength);
}

function formatTimestamp() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .formatToParts(now)
    .reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});

  const ms = String(now.getMilliseconds()).padStart(3, '0');
  return `${parts.year}-${parts.month}-${parts.day}_${parts.hour}-${parts.minute}-${parts.second}-${ms}_IST`;
}

Before(async function (scenario) {
  const rawFeatureUri = scenario.gherkinDocument?.uri || 'feature';
  const featureName = sanitizeName(path.basename(rawFeatureUri, '.feature'));
  const testCaseName = sanitizeName(scenario.pickle?.name || 'scenario');

  this.featureName = featureName;
  this.testCaseName = testCaseName;
  this.stepIndex = 0;

  this.testVideoDir = path.resolve('reports', browserName, featureName, testCaseName, 'videos');
  this.testScreenshotDir = path.resolve('reports', browserName, featureName, testCaseName, 'screenshots');

  fs.rmSync(this.testVideoDir, { recursive: true, force: true });
  fs.rmSync(this.testScreenshotDir, { recursive: true, force: true });
  fs.mkdirSync(this.testVideoDir, { recursive: true });
  fs.mkdirSync(this.testScreenshotDir, { recursive: true });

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
      dir: this.testVideoDir,
      size: {
        width: 1280,
        height: 720,
      },
    },
  });

  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(COMMON_TIMEOUT);
  this.page.setDefaultNavigationTimeout(COMMON_TIMEOUT);
});

AfterStep(async function (step) {
  this.stepIndex = (this.stepIndex || 0) + 1;

  try {
    if (this.page && !this.page.isClosed()) {
      const status = step.result?.status === Status.PASSED ? 'PASS' : 'FAIL';
      const stepText = sanitizeName(step.pickleStep?.text || 'step', 60);
      const timestamp = formatTimestamp();

      const screenshotPath = path.join(
        this.testScreenshotDir,
        `Step_${this.stepIndex}_${stepText}_${status}_${timestamp}.png`
      );

      const screenshot = await this.page.screenshot({
        path: screenshotPath,
        fullPage: false,
        animations: 'disabled',
      });

      await this.attach(screenshot, 'image/png');
    }
  } catch (error) {
    console.error(`Step ${this.stepIndex} screenshot error:`, error);
  }
});

After(async function () {
  const video = this.page ? this.page.video() : null;

  try {
    if (this.page && !this.page.isClosed()) {
      await this.page.close();
    }

    if (this.context) {
      await this.context.close();
    }

    if (video) {
      const rawVideoPath = await video.path().catch(() => null);
      if (rawVideoPath && fs.existsSync(rawVideoPath)) {
        const targetVideoName = `${this.testCaseName}_${formatTimestamp()}.webm`;
        const targetVideoPath = path.join(this.testVideoDir, targetVideoName);
        fs.renameSync(rawVideoPath, targetVideoPath);

        // Keep only the single renamed video for this test case (remove extra tab videos)
        for (const file of fs.readdirSync(this.testVideoDir)) {
          if (file !== targetVideoName) {
            fs.rmSync(path.join(this.testVideoDir, file), { force: true });
          }
        }
        console.log(`Video saved: ${targetVideoPath}`);
      }
    }
  } catch (error) {
    console.error('Video/Cleanup error:', error);
  } finally {
    if (this.browser) {
      await this.browser.close();
    }
  }
});

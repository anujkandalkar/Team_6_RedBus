const fs = require('node:fs');
const path = require('node:path');
const { Formatter, Status } = require('@cucumber/cucumber');
const ExtentReport = require('./extentReport');

/**
 * Converts a Cucumber protobuf duration object to milliseconds.
 * @param {{ seconds?: number, nanos?: number }} [duration]
 * @returns {number}
 */
function durationToMs(duration) {
  if (!duration) return 0;
  return (duration.seconds || 0) * 1000 + Math.round((duration.nanos || 0) / 1e6);
}

/**
 * Maps Cucumber step/scenario status to normalized Extent Report status.
 * @param {string} status
 * @returns {'passed' | 'failed' | 'skipped'}
 */
function normalizeCucumberStatus(status) {
  if (status === Status.PASSED) return 'passed';
  if (status === Status.SKIPPED) return 'skipped';
  return 'failed';
}

/**
 * Cucumber.js Formatter that generates and incrementally updates Extent-style HTML dashboards:
 * - reports/extent-report/common/ (all executed scenarios, updated after each scenario)
 * - reports/extent-report/<module>/ (per-feature-folder e.g. railways, hotels, buses)
 * - reports/extent-report/failed/ (failed scenarios only, updated whenever a scenario fails)
 */
class CucumberExtentFormatter extends Formatter {
  constructor(options) {
    super(options);
    this.projectName = 'Team_6_RedBus';
    this.browserName = process.env.BROWSER || 'chromium';
    this.suiteName = `RedBus Cucumber BDD Suite (${this.browserName})`;
    this.outputDir = path.resolve(process.cwd(), 'reports', 'extent-report');
    this.reportPrefix = `ExtentReport_BDD_${this.browserName}`;
    this.startTime = new Date();
    this.runTimestamps = ExtentReport.formatTimestamps(this.startTime);
    this.screenshotDir = path.join(this.outputDir, 'screenshots', this.runTimestamps.fileStamp);
    this.htmlBuilder = new ExtentReport({
      projectName: this.projectName,
      suiteName: this.suiteName,
      outputDir: this.outputDir,
    });
    this.htmlBuilder.browsers.add(this.browserName);

    options.eventBroadcaster.on('envelope', (envelope) => {
      if (envelope.testRunStarted) {
        this.onTestRunStarted();
      } else if (envelope.testCaseFinished) {
        this.onTestCaseFinished(envelope.testCaseFinished);
      } else if (envelope.testRunFinished) {
        this.onTestRunFinished();
      }
    });
  }

  onTestRunStarted() {
    this.startTime = new Date();
    this.runTimestamps = ExtentReport.formatTimestamps(this.startTime);
    this.screenshotDir = path.join(this.outputDir, 'screenshots', this.runTimestamps.fileStamp);
    this.htmlBuilder.startTime = this.startTime;
    this.htmlBuilder.runTimestamps = this.runTimestamps;
    this.htmlBuilder.screenshotDir = this.screenshotDir;

    fs.mkdirSync(this.outputDir, { recursive: true });
    fs.mkdirSync(path.join(this.outputDir, 'common'), { recursive: true });
    fs.mkdirSync(path.join(this.outputDir, 'failed'), { recursive: true });
    fs.mkdirSync(this.screenshotDir, { recursive: true });
  }

  onTestCaseFinished(testCaseFinished) {
    if (testCaseFinished.willBeRetried) return;

    const attempt = this.eventDataCollector.getTestCaseAttempt(
      testCaseFinished.testCaseStartedId
    );
    if (!attempt) return;

    const { pickle, gherkinDocument, stepResults, worstTestStepResult, stepAttachments } =
      attempt;

    const status = normalizeCucumberStatus(worstTestStepResult?.status);
    const featureName = gherkinDocument?.feature?.name || 'Feature';
    const relativeFile = (pickle?.uri || 'unknown').replace(/\\/g, '/');
    const moduleName = ExtentReport.extractModuleName(relativeFile);

    let durationMs = 0;
    const errorMessages = [];
    const stackTraces = [];
    const stepImageBuffers = [];

    const stepResultEntries = Object.entries(stepResults || {});
    for (const [stepId, res] of stepResultEntries) {
      durationMs += durationToMs(res?.duration);
      if (res?.status && res.status !== Status.PASSED && res.status !== Status.SKIPPED) {
        const msg = ExtentReport.stripAnsi(
          res.exception?.message || res.message || `Step ${res.status}`
        ).trim();
        const stack = ExtentReport.stripAnsi(res.exception?.stackTrace || '').trim();
        if (msg) errorMessages.push(msg);
        if (stack) stackTraces.push(stack);
      }

      const attachments = (stepAttachments && stepAttachments[stepId]) || [];
      for (const att of attachments) {
        if (att.mediaType?.startsWith('image/') && att.body) {
          stepImageBuffers.push({
            body: att.body,
            encoding: att.contentEncoding === 'BASE64' ? 'base64' : 'utf8',
            ext: att.mediaType === 'image/jpeg' ? '.jpg' : '.png',
            failedStep: res?.status === Status.FAILED,
          });
        }
      }
    }

    const screenshots = [];
    if (status === 'failed' && stepImageBuffers.length > 0) {
      const failedImages = stepImageBuffers.filter((img) => img.failedStep);
      const selected =
        failedImages.length > 0
          ? failedImages
          : [stepImageBuffers[stepImageBuffers.length - 1]];

      selected.forEach((img, idx) => {
        const fileName = `${ExtentReport.sanitizeFileName(pickle?.name || 'scenario')}_${this.browserName}_${this.htmlBuilder.tests.length + 1}_${idx + 1}${img.ext}`;
        const destPath = path.join(this.screenshotDir, fileName);
        try {
          fs.mkdirSync(this.screenshotDir, { recursive: true });
          fs.writeFileSync(destPath, Buffer.from(img.body, img.encoding));
          screenshots.push(path.relative(this.outputDir, destPath).replace(/\\/g, '/'));
        } catch (err) {
          console.error('CucumberExtentFormatter screenshot save error:', err.message);
        }
      });
    }

    const tags = (pickle?.tags || []).map((t) => t.name).join(' ');
    const description = tags ? `${featureName} (${tags})` : featureName;

    this.htmlBuilder.recordAndUpdate({
      id: `tc-1`,
      title: pickle?.name || 'Unnamed Scenario',
      description,
      module: moduleName,
      file: relativeFile,
      line: 0,
      browser: this.browserName,
      status,
      rawStatus: worstTestStepResult?.status || 'UNKNOWN',
      durationMs,
      retry: 0,
      errorMessage: errorMessages.join('\n\n'),
      stackTrace: stackTraces.join('\n\n---\n\n'),
      screenshots,
    });
  }

  onTestRunFinished() {
    const paths = this.htmlBuilder.writeAllReports();

    console.log(`\nExtent Report (Common) generated: ${paths.commonPath}`);
    for (const mp of paths.modulePaths) {
      console.log(`Extent Report (Module) generated: ${mp}`);
    }
    if (paths.failedPath) {
      console.log(`Extent Report (Failed Only) generated: ${paths.failedPath}`);
    }
  }
}

module.exports = CucumberExtentFormatter;

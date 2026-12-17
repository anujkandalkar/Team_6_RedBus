const fs = require('node:fs');
const path = require('node:path');

/**
 * Strips ANSI escape sequences from Playwright error output for clean HTML rendering.
 * @param {string} value
 * @returns {string}
 */
function stripAnsi(value) {
  return String(value || '').replace(
    // eslint-disable-next-line no-control-regex
    /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><~]/g,
    ''
  );
}

/**
 * Escapes HTML special characters to prevent markup injection in report fields.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formats milliseconds into a concise human-readable duration string.
 * @param {number} ms
 * @returns {string}
 */
function formatDuration(ms) {
  const safeMs = Math.max(0, Math.round(ms || 0));
  if (safeMs < 1000) return `${safeMs}ms`;
  const totalSeconds = safeMs / 1000;
  if (totalSeconds < 60) return `${totalSeconds.toFixed(2)}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1);
  return `${minutes}m ${seconds}s`;
}

/**
 * Sanitizes a string for safe filesystem usage.
 * @param {string} value
 * @param {number} [maxLength]
 * @returns {string}
 */
function sanitizeFileName(value, maxLength = 70) {
  return String(value || 'test')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, maxLength);
}

/**
 * Formats a Date into filename-safe and display-friendly timestamps.
 * @param {Date} date
 * @returns {{ fileStamp: string, display: string }}
 */
function formatTimestamps(date) {
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return {
    fileStamp: `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`,
    display: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
  };
}

/**
 * Maps Playwright test result statuses to normalized Extent Report statuses.
 * @param {string} status
 * @returns {'passed' | 'failed' | 'skipped'}
 */
function normalizeStatus(status) {
  if (status === 'passed') return 'passed';
  if (status === 'skipped') return 'skipped';
  return 'failed';
}

/**
 * Extracts the module/feature folder name (e.g. railways, hotels, buses, trains)
 * from a relative feature or spec file path.
 * @param {string} relativePath
 * @returns {string}
 */
function extractModuleName(relativePath) {
  const normalized = String(relativePath || '').replace(/\\/g, '/');
  const bddMatch = normalized.match(/(?:^|\/)BDD\/features\/([^/]+)\//i);
  if (bddMatch) return sanitizeFileName(bddMatch[1], 40) || 'general';
  const tddMatch = normalized.match(/(?:^|\/)tests\/TestScript\/([^/]+)\//i);
  if (tddMatch) return sanitizeFileName(tddMatch[1], 40) || 'general';
  return 'general';
}

/**
 * Custom Playwright Reporter generating interactive, Extent-style HTML dashboards:
 * - reports/extent-report/common/ (all executed tests, updated after every test)
 * - reports/extent-report/<module>/ (per-module folder like railways, hotels, buses)
 * - reports/extent-report/failed/ (failed tests only, updated whenever a test fails)
 */
class ExtentReport {
  /**
   * @param {object} [options]
   * @param {string} [options.projectName]
   * @param {string} [options.suiteName]
   * @param {string} [options.outputDir]
   */
  constructor(options = {}) {
    this.projectName = options.projectName || 'Team_6_RedBus';
    this.suiteName = options.suiteName || 'RedBus Playwright Automation Suite';
    this.outputDir = path.resolve(
      process.cwd(),
      options.outputDir || path.join('reports', 'extent-report')
    );
    this.startTime = new Date();
    this.runTimestamps = formatTimestamps(this.startTime);
    this.screenshotDir = path.join(this.outputDir, 'screenshots', this.runTimestamps.fileStamp);
    this.tests = [];
    this.browsers = new Set();
  }

  onBegin(config) {
    this.startTime = new Date();
    this.runTimestamps = formatTimestamps(this.startTime);
    this.screenshotDir = path.join(this.outputDir, 'screenshots', this.runTimestamps.fileStamp);
    fs.mkdirSync(this.outputDir, { recursive: true });
    fs.mkdirSync(path.join(this.outputDir, 'common'), { recursive: true });
    fs.mkdirSync(path.join(this.outputDir, 'failed'), { recursive: true });
    fs.mkdirSync(this.screenshotDir, { recursive: true });

    if (Array.isArray(config?.projects)) {
      for (const proj of config.projects) {
        if (proj?.name) this.browsers.add(proj.name);
      }
    }
  }

  onTestEnd(test, result) {
    const status = normalizeStatus(result.status);
    const project = test.parent?.project?.();
    const browserName = project?.name || 'chromium';
    this.browsers.add(browserName);

    const relativeFile = test.location?.file
      ? path.relative(process.cwd(), test.location.file).replace(/\\/g, '/')
      : 'unknown';
    const moduleName = extractModuleName(relativeFile);

    const titlePath = test.titlePath().filter(Boolean);
    const suiteSegments = titlePath.slice(1, -1);
    const descriptionAnnotation = (test.annotations || []).find(
      (a) => a.type === 'description' || a.type === 'info'
    );
    const description =
      descriptionAnnotation?.description ||
      (suiteSegments.length ? `${suiteSegments.join(' > ')} (${relativeFile})` : relativeFile);

    const errorMessages = [];
    const stackTraces = [];
    for (const err of result.errors || []) {
      const msg = stripAnsi(err.message || '').trim();
      const stack = stripAnsi(err.stack || '').trim();
      if (msg) errorMessages.push(msg);
      if (stack) stackTraces.push(stack);
    }

    const screenshots = [];
    const screenshotAttachments = (result.attachments || []).filter(
      (att) =>
        att.contentType?.startsWith('image/') ||
        att.name?.toLowerCase().includes('screenshot')
    );

    screenshotAttachments.forEach((att, idx) => {
      const ext = att.contentType === 'image/jpeg' ? '.jpg' : '.png';
      const fileName = `${sanitizeFileName(test.title)}_${browserName}_${this.tests.length + 1}_${idx + 1}${ext}`;
      const destPath = path.join(this.screenshotDir, fileName);

      try {
        if (att.path && fs.existsSync(att.path)) {
          fs.copyFileSync(att.path, destPath);
          screenshots.push(
            path.relative(this.outputDir, destPath).replace(/\\/g, '/')
          );
        } else if (att.body) {
          fs.writeFileSync(destPath, att.body);
          screenshots.push(
            path.relative(this.outputDir, destPath).replace(/\\/g, '/')
          );
        }
      } catch (copyErr) {
        console.error('ExtentReport screenshot save error:', copyErr.message);
      }
    });

    const record = {
      id: `tc-${this.tests.length + 1}`,
      title: test.title,
      description,
      module: moduleName,
      file: relativeFile,
      line: test.location?.line || 0,
      browser: browserName,
      status,
      rawStatus: result.status,
      durationMs: result.duration || 0,
      retry: result.retry || 0,
      errorMessage: errorMessages.join('\n\n'),
      stackTrace: stackTraces.join('\n\n---\n\n'),
      screenshots,
    };

    this.recordAndUpdate(record);
  }

  onEnd(result) {
    const totalDurationMs =
      typeof result?.duration === 'number' && result.duration > 0 ? result.duration : null;
    const paths = this.writeAllReports({ totalDurationMs });
    console.log(`\nExtent Report (Common) generated: ${paths.commonPath}`);
    for (const mp of paths.modulePaths) {
      console.log(`Extent Report (Module) generated: ${mp}`);
    }
    if (paths.failedPath) {
      console.log(`Extent Report (Failed Only) generated: ${paths.failedPath}`);
    }
  }

  /**
   * Loads persisted test records from reports/extent-report/.state/history.json.
   * @returns {Array}
   */
  loadHistory() {
    const stateFile = path.join(this.outputDir, '.state', 'history.json');
    try {
      if (fs.existsSync(stateFile)) {
        const parsed = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // Ignore corrupt state and start fresh
    }
    return [];
  }

  /**
   * Saves persisted test records to reports/extent-report/.state/history.json.
   * @param {Array} records
   */
  saveHistory(records) {
    const stateDir = path.join(this.outputDir, '.state');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.writeFileSync(path.join(stateDir, 'history.json'), JSON.stringify(records, null, 2), 'utf8');
  }

  /**
   * Upserts a single test record into persistent history and regenerates reports.
   * @param {object} record
   */
  recordAndUpdate(record) {
    const history = this.loadHistory();
    const key = `${record.file}::${record.title}::${record.browser}`;
    const existingIdx = history.findIndex(
      (item) => `${item.file}::${item.title}::${item.browser}` === key
    );
    if (existingIdx >= 0) {
      history[existingIdx] = { ...record, id: `tc-${existingIdx + 1}` };
    } else {
      history.push({ ...record, id: `tc-${history.length + 1}` });
    }
    this.saveHistory(history);
    this.tests = history;
    return this.writeAllReports({ touchModule: record.module });
  }

  /**
   * Writes/updates the single common report, single module-specific report(s), and single failed-only report.
   * Called after every test case so reports stay up-to-date in real time and accumulate across runs.
   * @param {object} [opts]
   * @param {string} [opts.touchModule]
   * @param {number|null} [opts.totalDurationMs]
   */
  writeAllReports(opts = {}) {
    const allTests = this.loadHistory();
    this.tests = allTests;
    this.runTimestamps = formatTimestamps(new Date());

    const totalAllDuration = allTests.reduce((sum, t) => sum + (t.durationMs || 0), 0);
    const commonDir = path.join(this.outputDir, 'common');
    const commonPath = path.join(commonDir, 'ExtentReport.html');
    this.writeReportFile(commonPath, allTests, this.suiteName, totalAllDuration, '../');

    const modulesToWrite = opts.touchModule
      ? [opts.touchModule]
      : Array.from(new Set(allTests.map((t) => t.module || 'general')));

    const modulePaths = [];
    for (const mod of modulesToWrite) {
      const modTests = allTests.filter((t) => (t.module || 'general') === mod);
      if (modTests.length === 0) continue;
      const modDir = path.join(this.outputDir, mod);
      const modPath = path.join(modDir, `ExtentReport_${mod}.html`);
      const modDuration = modTests.reduce((sum, t) => sum + (t.durationMs || 0), 0);
      this.writeReportFile(modPath, modTests, `${this.suiteName} - ${mod}`, modDuration, '../');
      modulePaths.push(modPath);
    }

    const failedTests = allTests.filter((t) => t.status === 'failed');
    const failedDir = path.join(this.outputDir, 'failed');
    const failedPathCandidate = path.join(failedDir, 'ExtentReport_failed.html');
    let failedPath = null;
    if (failedTests.length > 0) {
      const failedDuration = failedTests.reduce((sum, t) => sum + (t.durationMs || 0), 0);
      this.writeReportFile(
        failedPathCandidate,
        failedTests,
        `${this.suiteName} - Failed Cases`,
        failedDuration,
        '../'
      );
      failedPath = failedPathCandidate;
    } else if (fs.existsSync(failedPathCandidate)) {
      fs.rmSync(failedPathCandidate, { force: true });
    }

    return { commonPath, modulePaths, failedPath };
  }

  /**
   * Computes summary metrics and writes a single HTML report file.
   * @param {string} filePath
   * @param {Array} testsList
   * @param {string} suiteTitle
   * @param {number} durationMs
   * @param {string} screenshotRelPrefix
   */
  writeReportFile(filePath, testsList, suiteTitle, durationMs, screenshotRelPrefix = '') {
    const total = testsList.length;
    const passed = testsList.filter((t) => t.status === 'passed').length;
    const failed = testsList.filter((t) => t.status === 'failed').length;
    const skipped = testsList.filter((t) => t.status === 'skipped').length;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';
    const browsers = Array.from(new Set(testsList.map((t) => t.browser).filter(Boolean)));

    const mappedTests = screenshotRelPrefix
      ? testsList.map((t) => ({
          ...t,
          screenshots: (t.screenshots || []).map((s) => `${screenshotRelPrefix}${s}`),
        }))
      : testsList;

    const html = this.buildHtml({
      projectName: this.projectName,
      suiteName: suiteTitle,
      executionDate: this.runTimestamps.display,
      total,
      passed,
      failed,
      skipped,
      passRate,
      totalDuration: formatDuration(durationMs),
      browsers: browsers.length ? browsers : Array.from(this.browsers),
      tests: mappedTests,
    });

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, html, 'utf8');
  }

  /**
   * Builds a self-contained interactive HTML dashboard.
   * @param {object} data
   * @returns {string}
   */
  buildHtml(data) {
    const {
      projectName,
      suiteName,
      executionDate,
      total,
      passed,
      failed,
      skipped,
      passRate,
      totalDuration,
      browsers,
      tests,
    } = data;

    const passAngle = total > 0 ? (passed / total) * 360 : 0;
    const failAngle = total > 0 ? (failed / total) * 360 : 0;
    const donutGradient =
      total === 0
        ? '#334155 0deg 360deg'
        : `#10b981 0deg ${passAngle}deg, #ef4444 ${passAngle}deg ${passAngle + failAngle}deg, #f59e0b ${passAngle + failAngle}deg 360deg`;

    const browserStats = browsers.map((b) => {
      const bTests = tests.filter((t) => t.browser === b);
      const bPass = bTests.filter((t) => t.status === 'passed').length;
      const bFail = bTests.filter((t) => t.status === 'failed').length;
      const bSkip = bTests.filter((t) => t.status === 'skipped').length;
      return { name: b, total: bTests.length, passed: bPass, failed: bFail, skipped: bSkip };
    });

    const navItemsHtml = tests
      .map(
        (t) => `
        <a href="#${t.id}" class="nav-item status-${t.status}" data-status="${t.status}" data-browser="${escapeHtml(t.browser)}" data-search="${escapeHtml(`${t.title} ${t.description} ${t.browser}`.toLowerCase())}">
          <span class="dot dot-${t.status}"></span>
          <span class="nav-title">${escapeHtml(t.title)}</span>
          <span class="nav-badge">${escapeHtml(t.browser)}</span>
        </a>`
      )
      .join('');

    const testCardsHtml = tests
      .map((t) => {
        const statusLabel = t.status.toUpperCase();
        const screenshotsHtml = t.screenshots.length
          ? `<div class="screenshots-block">
               <div class="section-label">Failure Screenshot${t.screenshots.length > 1 ? 's' : ''}</div>
               <div class="screenshot-grid">
                 ${t.screenshots
                   .map(
                     (src) => `
                   <div class="screenshot-card" onclick="openModal('${escapeHtml(src)}', '${escapeHtml(t.title)}')">
                     <img src="${escapeHtml(src)}" alt="Failure screenshot for ${escapeHtml(t.title)}" loading="lazy" />
                     <span>Click to expand</span>
                   </div>`
                   )
                   .join('')}
               </div>
             </div>`
          : '';

        const errorHtml =
          t.errorMessage || t.stackTrace
            ? `<details class="error-details" ${t.status === 'failed' ? 'open' : ''}>
                 <summary>Error &amp; Stack Trace</summary>
                 ${t.errorMessage ? `<div class="error-message">${escapeHtml(t.errorMessage)}</div>` : ''}
                 ${t.stackTrace ? `<pre class="stack-trace">${escapeHtml(t.stackTrace)}</pre>` : ''}
               </details>`
            : '';

        return `
        <article id="${t.id}" class="test-card status-${t.status}" data-status="${t.status}" data-browser="${escapeHtml(t.browser)}" data-search="${escapeHtml(`${t.title} ${t.description} ${t.file} ${t.browser}`.toLowerCase())}">
          <div class="test-header">
            <div class="test-title-wrap">
              <span class="status-pill pill-${t.status}">${statusLabel}</span>
              <h3 class="test-title">${escapeHtml(t.title)}</h3>
              ${t.retry > 0 ? `<span class="meta-chip">Retry #${t.retry}</span>` : ''}
            </div>
            <div class="test-meta">
              ${t.module ? `<span class="meta-chip">Module: ${escapeHtml(t.module)}</span>` : ''}
              <span class="meta-chip">Browser: ${escapeHtml(t.browser)}</span>
              <span class="meta-chip">Duration: ${formatDuration(t.durationMs)}</span>
            </div>
          </div>
          <div class="test-desc">${escapeHtml(t.description)} &bull; <code>${escapeHtml(t.file)}${t.line ? `:${t.line}` : ''}</code></div>
          ${errorHtml}
          ${screenshotsHtml}
        </article>`;
      })
      .join('');

    const browserCardsHtml = browserStats
      .map(
        (b) => `
        <div class="browser-row">
          <div class="browser-name">${escapeHtml(b.name)}</div>
          <div class="browser-counts">
            <span class="c-total">Total: ${b.total}</span>
            <span class="c-pass">Pass: ${b.passed}</span>
            <span class="c-fail">Fail: ${b.failed}</span>
            <span class="c-skip">Skip: ${b.skipped}</span>
          </div>
        </div>`
      )
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(projectName)} - Extent Report</title>
  <style>
    :root {
      --bg: #0f172a;
      --surface: #1e293b;
      --surface-2: #273549;
      --border: #334155;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --pass: #10b981;
      --fail: #ef4444;
      --skip: #f59e0b;
      --accent: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      min-height: 100vh;
    }
    .sidebar {
      width: 300px;
      background: #0b1120;
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand {
      padding: 20px;
      border-bottom: 1px solid var(--border);
    }
    .brand h1 { margin: 0; font-size: 18px; color: var(--accent); }
    .brand p { margin: 4px 0 0; font-size: 12px; color: var(--muted); }
    .sidebar-search { padding: 12px 16px; border-bottom: 1px solid var(--border); }
    .sidebar-search input {
      width: 100%;
      padding: 8px 10px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 13px;
    }
    .nav-list { overflow-y: auto; padding: 8px; flex: 1; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      color: var(--text);
      text-decoration: none;
      font-size: 13px;
      margin-bottom: 4px;
    }
    .nav-item:hover { background: var(--surface); }
    .nav-title { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nav-badge { font-size: 10px; color: var(--muted); background: var(--surface-2); padding: 2px 6px; border-radius: 999px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .dot-passed { background: var(--pass); }
    .dot-failed { background: var(--fail); }
    .dot-skipped { background: var(--skip); }

    .main { flex: 1; padding: 24px 32px; max-width: 1280px; }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 24px;
    }
    .header-bar h2 { margin: 0; font-size: 24px; }
    .header-sub { color: var(--muted); font-size: 13px; margin-top: 4px; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 14px;
      margin-bottom: 24px;
    }
    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
    }
    .kpi-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
    .kpi-value { font-size: 28px; font-weight: 700; margin-top: 6px; }
    .kpi-pass { color: var(--pass); }
    .kpi-fail { color: var(--fail); }
    .kpi-skip { color: var(--skip); }
    .kpi-accent { color: var(--accent); }

    .analytics-grid {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 18px;
    }
    .panel h3 { margin: 0 0 14px; font-size: 15px; color: var(--muted); }
    .donut-wrap { display: flex; align-items: center; gap: 18px; }
    .donut {
      width: 110px;
      height: 110px;
      border-radius: 50%;
      background: conic-gradient(${donutGradient});
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .donut::after {
      content: "${passRate}%";
      width: 74px;
      height: 74px;
      border-radius: 50%;
      background: var(--surface);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 15px;
    }
    .legend { font-size: 13px; display: flex; flex-direction: column; gap: 6px; }
    .legend-item { display: flex; align-items: center; gap: 8px; }
    .browser-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 12px;
      border-radius: 8px;
      background: var(--surface-2);
      margin-bottom: 8px;
      font-size: 13px;
    }
    .browser-name { font-weight: 600; text-transform: capitalize; }
    .browser-counts { display: flex; gap: 12px; }
    .c-pass { color: var(--pass); }
    .c-fail { color: var(--fail); }
    .c-skip { color: var(--skip); }

    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 18px;
      align-items: center;
    }
    .filter-btn {
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      cursor: pointer;
      font-size: 13px;
    }
    .filter-btn.active { background: var(--accent); color: #0f172a; border-color: var(--accent); font-weight: 600; }

    .test-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 4px solid var(--border);
      border-radius: 10px;
      padding: 16px 18px;
      margin-bottom: 14px;
    }
    .test-card.status-passed { border-left-color: var(--pass); }
    .test-card.status-failed { border-left-color: var(--fail); }
    .test-card.status-skipped { border-left-color: var(--skip); }

    .test-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .test-title-wrap { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .test-title { margin: 0; font-size: 16px; }
    .test-meta { display: flex; gap: 8px; flex-wrap: wrap; }
    .meta-chip { background: var(--surface-2); color: var(--muted); padding: 4px 10px; border-radius: 6px; font-size: 12px; }
    .status-pill { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; }
    .pill-passed { background: rgba(16, 185, 129, 0.16); color: var(--pass); }
    .pill-failed { background: rgba(239, 68, 68, 0.16); color: var(--fail); }
    .pill-skipped { background: rgba(245, 158, 11, 0.16); color: var(--skip); }
    .test-desc { margin-top: 8px; font-size: 13px; color: var(--muted); }
    .test-desc code { color: #cbd5e1; }

    .error-details { margin-top: 12px; background: #0b1120; border: 1px solid #7f1d1d; border-radius: 8px; padding: 10px 12px; }
    .error-details summary { cursor: pointer; font-weight: 600; color: #fca5a5; font-size: 13px; }
    .error-message { margin-top: 10px; color: #fecaca; font-size: 13px; white-space: pre-wrap; }
    .stack-trace { margin: 10px 0 0; padding: 10px; background: #020617; border-radius: 6px; color: #cbd5e1; font-size: 12px; overflow-x: auto; }

    .screenshots-block { margin-top: 12px; }
    .section-label { font-size: 12px; color: var(--muted); margin-bottom: 8px; text-transform: uppercase; }
    .screenshot-grid { display: flex; flex-wrap: wrap; gap: 12px; }
    .screenshot-card {
      width: 220px;
      background: #0b1120;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
    }
    .screenshot-card img { width: 100%; height: 125px; object-fit: cover; display: block; }
    .screenshot-card span { display: block; padding: 6px 8px; font-size: 11px; color: var(--accent); text-align: center; }

    .modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.88);
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 24px;
    }
    .modal.open { display: flex; }
    .modal-inner { max-width: 92vw; max-height: 92vh; text-align: center; }
    .modal-inner img { max-width: 100%; max-height: 82vh; border-radius: 8px; border: 1px solid var(--border); }
    .modal-caption { margin-top: 10px; font-size: 14px; color: var(--text); }

    @media (max-width: 900px) {
      .sidebar { display: none; }
      .analytics-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <aside class="sidebar">
    <div class="brand">
      <h1>${escapeHtml(projectName)}</h1>
      <p>${escapeHtml(suiteName)}</p>
    </div>
    <div class="sidebar-search">
      <input id="searchInput" type="text" placeholder="Search test cases..." oninput="applyFilters()" />
    </div>
    <nav class="nav-list">
      ${navItemsHtml}
    </nav>
  </aside>

  <main class="main">
    <div class="header-bar">
      <div>
        <h2>${escapeHtml(suiteName)}</h2>
        <div class="header-sub">Executed on ${escapeHtml(executionDate)} &bull; Total Duration: ${escapeHtml(totalDuration)} &bull; Browsers: ${escapeHtml(browsers.join(', ') || 'chromium')}</div>
      </div>
    </div>

    <section class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Tests</div><div class="kpi-value">${total}</div></div>
      <div class="kpi-card"><div class="kpi-label">Passed</div><div class="kpi-value kpi-pass">${passed}</div></div>
      <div class="kpi-card"><div class="kpi-label">Failed</div><div class="kpi-value kpi-fail">${failed}</div></div>
      <div class="kpi-card"><div class="kpi-label">Skipped</div><div class="kpi-value kpi-skip">${skipped}</div></div>
      <div class="kpi-card"><div class="kpi-label">Pass Rate</div><div class="kpi-value kpi-accent">${passRate}%</div></div>
      <div class="kpi-card"><div class="kpi-label">Duration</div><div class="kpi-value">${escapeHtml(totalDuration)}</div></div>
    </section>

    <section class="analytics-grid">
      <div class="panel">
        <h3>Execution Distribution</h3>
        <div class="donut-wrap">
          <div class="donut"></div>
          <div class="legend">
            <div class="legend-item"><span class="dot dot-passed"></span> Passed (${passed})</div>
            <div class="legend-item"><span class="dot dot-failed"></span> Failed (${failed})</div>
            <div class="legend-item"><span class="dot dot-skipped"></span> Skipped (${skipped})</div>
          </div>
        </div>
      </div>
      <div class="panel">
        <h3>Browser Breakdown</h3>
        ${browserCardsHtml || '<div class="header-sub">No browser breakdown available.</div>'}
      </div>
    </section>

    <div class="filter-bar">
      <button class="filter-btn active" onclick="setStatusFilter('all', this)">All (${total})</button>
      <button class="filter-btn" onclick="setStatusFilter('passed', this)">Passed (${passed})</button>
      <button class="filter-btn" onclick="setStatusFilter('failed', this)">Failed (${failed})</button>
      <button class="filter-btn" onclick="setStatusFilter('skipped', this)">Skipped (${skipped})</button>
    </div>

    <section id="testsContainer">
      ${testCardsHtml || '<div class="panel">No test results recorded.</div>'}
    </section>
  </main>

  <div id="imgModal" class="modal" onclick="closeModal()">
    <div class="modal-inner" onclick="event.stopPropagation()">
      <img id="modalImg" src="" alt="Screenshot preview" />
      <div id="modalCaption" class="modal-caption"></div>
    </div>
  </div>

  <script>
    let currentStatus = 'all';
    function setStatusFilter(status, btn) {
      currentStatus = status;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      applyFilters();
    }
    function applyFilters() {
      const q = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
      document.querySelectorAll('.test-card, .nav-item').forEach(el => {
        const matchStatus = currentStatus === 'all' || el.dataset.status === currentStatus;
        const matchQuery = !q || (el.dataset.search || '').includes(q);
        el.style.display = (matchStatus && matchQuery) ? '' : 'none';
      });
    }
    function openModal(src, title) {
      document.getElementById('modalImg').src = src;
      document.getElementById('modalCaption').textContent = title;
      document.getElementById('imgModal').classList.add('open');
    }
    function closeModal() {
      document.getElementById('imgModal').classList.remove('open');
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  </script>
</body>
</html>`;
  }
}

ExtentReport.stripAnsi = stripAnsi;
ExtentReport.formatDuration = formatDuration;
ExtentReport.formatTimestamps = formatTimestamps;
ExtentReport.sanitizeFileName = sanitizeFileName;
ExtentReport.extractModuleName = extractModuleName;

module.exports = ExtentReport;

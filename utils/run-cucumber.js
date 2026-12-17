const { spawn } = require('node:child_process');
const path = require('node:path');

const browsers = ['chromium', 'firefox', 'webkit'];
const requested = process.argv[2] || 'chromium';
const selectedBrowsers = requested === 'all' ? browsers : [requested];
const isParallelAll = selectedBrowsers.length > 1;
const cucumberCli = path.join(
  __dirname,
  '..',
  'node_modules',
  '@cucumber',
  'cucumber',
  'bin',
  'cucumber.js'
);

if (selectedBrowsers.some((browser) => !browsers.includes(browser))) {
  console.error(
    `Unsupported browser "${requested}". Choose chromium, firefox, webkit, or all.`
  );
  process.exitCode = 1;
} else {
  const cucumberArgs = process.argv.slice(3);

  const runBrowser = (browser) =>
    new Promise((resolve) => {
      const formatArgs = isParallelAll
        ? [
            '--format',
            'summary',
            '--format',
            `html:reports/cucumber-report-${browser}.html`,
            '--format',
            './utils/cucumberExtentFormatter.js',
          ]
        : [];

      const child = spawn(
        process.execPath,
        [cucumberCli, ...formatArgs, ...cucumberArgs],
        {
          stdio: isParallelAll ? ['ignore', 'pipe', 'pipe'] : 'inherit',
          env: { ...process.env, BROWSER: browser },
        }
      );

      if (isParallelAll) {
        console.log(`Started Cucumber scenarios on ${browser}...`);
        child.stdout.on('data', (chunk) => {
          for (const line of chunk.toString().split(/\r?\n/)) {
            if (line) console.log(`[${browser}] ${line}`);
          }
        });
        child.stderr.on('data', (chunk) => {
          for (const line of chunk.toString().split(/\r?\n/)) {
            if (line) console.error(`[${browser}] ${line}`);
          }
        });
      } else {
        console.log(`\nRunning Cucumber scenarios on ${browser}...\n`);
      }

      child.once('error', (error) => {
        console.error(`Could not start Cucumber for ${browser}:`, error);
        resolve(1);
      });
      child.once('close', (code) => {
        console.log(`Finished ${browser} (exit code: ${code})`);
        resolve(code === 0 ? 0 : 1);
      });
    });

  (async () => {
    const results = await Promise.all(selectedBrowsers.map(runBrowser));
    process.exitCode = results.some((code) => code !== 0) ? 1 : 0;
  })().catch((error) => {
    console.error('Cucumber browser runner failed:', error);
    process.exitCode = 1;
  });
}

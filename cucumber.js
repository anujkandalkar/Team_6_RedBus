/**
 * Cucumber.js configuration file.
 * Run tests using: npx cucumber-js (or npm test)
 */
module.exports = {
  default: {
    paths: ['BDD/features/**/*.feature'],
    require: ['BDD/StepDefinitions/**/*.js', 'BDD/Hooks/**/*.js'],
    format: [
      'progress-bar',
      `html:reports/cucumber-${process.env.BROWSER || 'chromium'}-report.html`,
      './utils/cucumberExtentFormatter.js',
    ],
  },
};

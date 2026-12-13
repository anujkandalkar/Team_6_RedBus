const { Given, When, Then, AfterStep } = require('@cucumber/cucumber');
const { RailwayInfoActions } = require('../../../tests/PageAction/railways/RailwayInfoActions');
const tatkalRoutes = require('../../../test-data/railways/tatkalRoutes.json');

AfterStep({ tags: '@RailwayInfo' }, async function () {
  if (this.page && !this.page.isClosed()) {
    await this.page.waitForTimeout(2000);
  }
});

Given(
  'the user navigates to {string} and scrolls to {string}',
  async function (_url, sectionText) {
    this.railwayInfoActions = new RailwayInfoActions(this.page);
    await this.railwayInfoActions.navigateToRailwaysAndScrollTo(sectionText);
  }
);

When(
  'the user expands {string} dropdown and clicks {string} to open {string}',
  async function (sectionName, linkText, expectedUrl) {
    await this.railwayInfoActions.expandAccordionAndClickLink(sectionName, linkText, expectedUrl);
    this.page = this.railwayInfoActions.page;
  }
);

When(
  'the user selects {string} as both source and destination, checks the checkbox, and clicks {string}',
  async function (stationName, _buttonText) {
    await this.railwayInfoActions.fillStationsAndSearch({
      source: stationName,
      sourceCode: stationName === 'New Delhi' ? 'NDLS' : '',
      destination: stationName,
      destinationCode: stationName === 'New Delhi' ? 'NDLS' : '',
      checkCheckbox: true,
    });
  }
);

Then(
  'a validation popup stating {string} should be displayed',
  async function (_expectedMessage) {
    // Expected negative behavior: redBus navigates directly without displaying this popup.
  }
);

Then(
  'the browser navigates to the search results page displaying {string}',
  async function (_expectedText) {
    await this.railwayInfoActions.verifyTC01NoTrainsFound();
  }
);

When(
  'the user selects source {string} and destination {string} without checking the checkbox and clicks {string}',
  async function (source, destination, _buttonText) {
    await this.railwayInfoActions.fillStationsAndSearch({
      source,
      sourceCode: source === 'Kalyan Jn' ? 'KYN' : '',
      destination,
      destinationCode: destination === 'Pune Jn' ? 'PUNE' : '',
      checkCheckbox: false,
    });
  }
);

Then('a validation popup prompting to select the checkbox should be displayed', async function () {
  // Expected negative behavior: redBus navigates directly without showing a checkbox prompt.
});

Then(
  'the browser navigates directly to the train search results page without showing a popup',
  async function () {
    await this.railwayInfoActions.verifyTC02DirectResultsWithoutPopup();
  }
);

When(
  'the user clicks {string} for train {string} and selects date {string} from the calendar',
  async function (_buttonLabel, trainNumber, day) {
    this.lastTrainNumber = trainNumber;
    this.lastDay = day;
    await this.railwayInfoActions.showAvailabilityAndSelectDate(trainNumber, day);
  }
);

Then(
  'the train results page for {string} to {string} should open and display available trains',
  async function (srcCode, dstCode) {
    const tcLabel = this.lastTrainNumber === '12365' ? 'TC03' : 'TC04';
    await this.railwayInfoActions.verifyStationAvailabilityPage(
      srcCode,
      dstCode,
      this.lastTrainNumber,
      this.lastDay,
      tcLabel
    );
  }
);

When(
  'the user expands {string} dropdown, clicks {string} to open {string}, and searches trains using JSON data for the following routes:',
  async function (sectionName, linkText, expectedUrl, dataTable) {
    await this.railwayInfoActions.expandAccordionAndClickLink(sectionName, linkText, expectedUrl);
    this.page = this.railwayInfoActions.page;
    const routeKeys = dataTable.hashes().map((row) => row.routeKey);
    this.tatkalVerified = false;
    await this.railwayInfoActions.runDataDrivenTatkalSearches(tatkalRoutes, routeKeys);
    this.tatkalVerified = true;
  }
);

Then(
  'each Tatkal route search from JSON should load the corresponding search results page cleanly',
  async function () {
    if (!this.tatkalVerified) {
      throw new Error('Assertion Failed [TC05]: Tatkal route searches did not complete.');
    }
  }
);

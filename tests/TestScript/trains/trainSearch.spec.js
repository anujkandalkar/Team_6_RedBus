const { test } = require('@playwright/test');
const { TrainSearchActions } = require('../../PageAction/trains/TrainSearchActions');

test.describe('RedBus Train Search', () => {
  test('TC_01 - Valid train search', async ({ page }) => {
    const actions = new TrainSearchActions(page);
    await actions.openWebsite('https://www.redbus.in');
    await actions.navigateToTrains();
    await actions.enterStation('Pune', 'From');
    await actions.enterStation('Bengaluru', 'To');
    await actions.selectJourneyDate('12-12-2026');
    await actions.clickSearchTrains();
    await actions.verifySearchResultsAndCapture('Pune', 'Bengaluru', '12-12-2026');
  });

  test('TC_02 - Same station validation', async ({ page }) => {
    const actions = new TrainSearchActions(page);
    await actions.openWebsite('https://www.redbus.in');
    await actions.navigateToTrains();
    await actions.enterStation('Pune', 'From');
    await actions.enterStation('Pune', 'To');
    await actions.clickSearchTrains();
    await actions.verifySameStationErrorAndCapture();
  });
});

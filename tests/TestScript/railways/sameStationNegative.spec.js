const { test } = require('@playwright/test');
const { TrainTicketActions } = require('../../PageAction/railways/TrainTicketActions');
const trainRoutesData = require('../../../test-data/railways/trainRoutesData.json');

test.describe('Train Ticket Search - Same Station Negative (TDD)', () => {
  test('Prevent searching when origin and destination stations are the same', async ({ page }) => {
    const trainActions = new TrainTicketActions(page);
    const data = trainRoutesData.negativeSameStation;

    await trainActions.navigateToRailways();
    await trainActions.searchTrain(data.fromCity, data.fromStation, data.toCity, data.toStation);
    await trainActions.verifySameStationBlocked();
  });
});

const { test } = require('@playwright/test');
const { TrainTicketActions } = require('../../PageAction/railways/TrainTicketActions');
const trainRoutesData = require('../../../test-data/railways/trainRoutesData.json');

test.describe('Train Ticket Search on redBus Railways', () => {
  test('Search trains with a valid route and travel date', async ({ page }) => {
    const trainActions = new TrainTicketActions(page);
    const data = trainRoutesData.positiveSearch;

    await trainActions.navigateToRailways();
    await trainActions.searchTrain(
      data.fromCity,
      data.fromStation,
      data.toCity,
      data.toStation,
      data.dateChip
    );
    await trainActions.verifySearchResults(data.fromCode, data.toCode, true);
  });

  test('Prevent searching when origin and destination stations are the same', async ({ page }) => {
    const trainActions = new TrainTicketActions(page);
    const data = trainRoutesData.negativeSameStation;

    await trainActions.navigateToRailways();
    await trainActions.searchTrain(data.fromCity, data.fromStation, data.toCity, data.toStation);
    await trainActions.verifySameStationBlocked();
  });

  for (const row of trainRoutesData.dataDrivenRoutes) {
    test(`Search trains for route ${row.expectedHeader} (${row.dateChip})`, async ({ page }) => {
      const trainActions = new TrainTicketActions(page);

      await trainActions.navigateToRailways();
      await trainActions.searchTrain(
        row.fromCity,
        row.fromStation,
        row.toCity,
        row.toStation,
        row.dateChip
      );
      await trainActions.verifySearchResults(row.fromCode, row.toCode);
    });
  }
});


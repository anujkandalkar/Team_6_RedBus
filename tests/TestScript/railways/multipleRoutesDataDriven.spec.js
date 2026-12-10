const { test } = require('@playwright/test');
const { TrainTicketActions } = require('../../PageAction/railways/TrainTicketActions');
const trainRoutesData = require('../../../test-data/railways/trainRoutesData.json');

test.describe('Train Ticket Search - Multiple Routes Data-Driven (TDD)', () => {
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

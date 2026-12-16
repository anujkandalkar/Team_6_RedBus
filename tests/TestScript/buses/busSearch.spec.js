const { test } = require('@playwright/test');
const { BusSearchActions } = require('../../PageAction/buses/BusSearchActions');

const validRoutes = [
  { from: 'Pune', to: 'Mumbai', date: '15' },
  { from: 'Pune', to: 'Delhi', date: '20' },
];

test.describe('Bus Search', () => {
  test('@201 Swap source and destination cities', async ({ page }) => {
    const busSearch = new BusSearchActions(page);

    await busSearch.openHomePage();
    await busSearch.enterFromCity('Pune');
    await busSearch.enterToCity('Delhi');
    await busSearch.clickSwapIcon();
    await busSearch.verifySwappedCities('Delhi', 'Pune');
    await busSearch.clickSearchBuses();
    await busSearch.verifySearchResults('Delhi', 'Pune');
  });

  test('@202 Attempt to select a past journey date', async ({ page }) => {
    const busSearch = new BusSearchActions(page);

    await busSearch.openHomePage();
    await busSearch.enterFromCity('Pune');
    await busSearch.enterToCity('Mumbai');
    await busSearch.openDatePicker();
    await busSearch.verifyPastDateNotSelectable();
  });

  for (const { from, to, date } of validRoutes) {
    test(`@203 Search buses using valid source and destination (${from} to ${to}, date ${date})`, async ({ page }) => {
      const busSearch = new BusSearchActions(page);

      await busSearch.openHomePage();
      await busSearch.enterFromCity(from);
      await busSearch.enterToCity(to);
      await busSearch.selectJourneyDate(date);
      await busSearch.clickSearchBuses();
      await busSearch.verifySearchResults(from, to);
    });
  }

  test('@204 Search using identical source and destination', async ({ page }) => {
    const busSearch = new BusSearchActions(page);

    await busSearch.openHomePage();
    await busSearch.enterFromCity('Pune');
    await busSearch.typeToCity('Pune');
    await busSearch.verifySameCityDestinationPrevented('Pune');
  });
});

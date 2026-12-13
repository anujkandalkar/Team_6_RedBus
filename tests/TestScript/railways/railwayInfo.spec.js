const { test } = require('@playwright/test');
const { RailwayInfoActions } = require('../../PageAction/railways/RailwayInfoActions');
const tatkalRoutes = require('../../../test-data/railways/tatkalRoutes.json');

test.describe('Railway Information, Stations & Tatkal Booking', () => {
  test('TC01 [Negative]: Premium Tatkal search with identical source and destination navigates to No Trains found', async ({ page }) => {
    const actions = new RailwayInfoActions(page);

    await actions.navigateToRailwaysAndScrollTo('redRail is featured on');
    await actions.expandAccordionAndClickLink(
      'Railway Information',
      'Premium Tatkal',
      'https://www.redbus.in/train-tickets/premium-tatkal-reservation'
    );
    await actions.fillStationsAndSearch({
      source: 'New Delhi',
      sourceCode: 'NDLS',
      destination: 'New Delhi',
      destinationCode: 'NDLS',
      checkCheckbox: true,
    });
    await actions.verifyTC01NoTrainsFound();
  });

  test('TC02 [Negative]: Premium Tatkal search without selecting the checkbox navigates to results page', async ({ page }) => {
    const actions = new RailwayInfoActions(page);

    await actions.navigateToRailwaysAndScrollTo('redRail is featured on');
    await actions.expandAccordionAndClickLink(
      'Railway Information',
      'Premium Tatkal',
      'https://www.redbus.in/train-tickets/premium-tatkal-reservation'
    );
    await actions.fillStationsAndSearch({
      source: 'Kalyan Jn',
      sourceCode: 'KYN',
      destination: 'Pune Jn',
      destinationCode: 'PUNE',
      checkCheckbox: false,
    });
    await actions.verifyTC02DirectResultsWithoutPopup();
  });

  test('TC03 [Positive]: Verify train availability for Patna Junction from Railway Stations', async ({ page }) => {
    const actions = new RailwayInfoActions(page);

    await actions.navigateToRailwaysAndScrollTo('Railway Stations');
    await actions.expandAccordionAndClickLink(
      'Railway Stations',
      'Patna Junction',
      'https://www.redbus.in/trains/stations/patna-junction-pnbe'
    );
    await actions.showAvailabilityAndSelectDate('12365', '16');
    await actions.verifyStationAvailabilityPage('PNBE', 'RNC', '12365', '16', 'TC03');
  });

  test('TC04 [Positive]: Verify train availability for Howrah Junction from Railway Stations', async ({ page }) => {
    const actions = new RailwayInfoActions(page);

    await actions.navigateToRailwaysAndScrollTo('Railway Stations');
    await actions.expandAccordionAndClickLink(
      'Railway Stations',
      'Howrah Junction',
      'https://www.redbus.in/trains/stations/howrah-junction-hwh'
    );
    await actions.showAvailabilityAndSelectDate('12863', '17');
    await actions.verifyStationAvailabilityPage('HWH', 'YPR', '12863', '17', 'TC04');
  });

  test('TC05 [DataDriven]: Tatkal Ticket Booking search across 3 routes from JSON', async ({ page }) => {
    const actions = new RailwayInfoActions(page);

    await actions.navigateToRailwaysAndScrollTo('Railway Information');
    await actions.expandAccordionAndClickLink(
      'Railway Information',
      'Tatkal Ticket Booking',
      'https://www.redbus.in/train-tickets/tatkal-reservation'
    );
    await actions.runDataDrivenTatkalSearches(tatkalRoutes, Object.keys(tatkalRoutes));
  });
});

const path = require('node:path');
const { test } = require('@playwright/test');
const { OrderFoodActions } = require('../../PageAction/railways/OrderFoodActions');
const { readCsvFile } = require('../../BaseClass/csvReader');

const csvPath = path.resolve(__dirname, '../../../test-data/railways/group_booking_data.csv');
const groupBookingRows = readCsvFile(csvPath);

test.describe('Order Food (IRCTC eCatering) - Railways', () => {
  test('@TC_FOOD_01 Verify Invalid PNR error when ordering Biryani', async ({ page }) => {
    const actions = new OrderFoodActions(page);
    await actions.navigateToRailways();
    await actions.openOrderFoodFromRailways();
    await actions.searchAndSelectFood('biryani', 'biryani');
    await actions.submitPnrOnListing('1234567890');
    await actions.verifyInvalidPnrErrorVisible();
  });

  test('@TC_FOOD_02 Verify PNR prompt when adding Pizza from Bhopal restaurant', async ({ page }) => {
    const actions = new OrderFoodActions(page);
    await actions.navigateToRailways();
    await actions.openOrderFoodFromRailways();
    await actions.searchAndSelectFood('pizza', 'pizza');
    await actions.selectFirstBhopalRestaurant();
    await actions.addFirstItemAndVerifyPnrPrompt();
  });

  for (const row of groupBookingRows) {
    test(`@TC_FOOD_03 Verify Group Booking validation error - ${row.expectedError}`, async ({ page }) => {
      const actions = new OrderFoodActions(page);
      await actions.navigateToECateringHome();
      await actions.submitGroupBookingAndVerifyError(row);
    });
  }

  test('@TC_FOOD_04 Verify PNR prompt when ordering via Important Stations (Nagpur)', async ({ page }) => {
    const actions = new OrderFoodActions(page);
    await actions.navigateToRailways();
    await actions.openOrderFoodFromRailways();
    await actions.orderViaNagpurStationAndVerifyPnrPrompt();
  });

  test('@TC_FOOD_05 Verify Register as a Restaurant Owner navigation URL', async ({ page }) => {
    const actions = new OrderFoodActions(page);
    await actions.navigateToRailways();
    await actions.openOrderFoodFromRailways();
    await actions.openVendorSignupAndVerify();
  });
});

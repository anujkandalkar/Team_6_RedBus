const path = require('node:path');
const { When, Then } = require('@cucumber/cucumber');
const { OrderFoodActions } = require('../../../tests/PageAction/railways/OrderFoodActions');
const { readCsvFile } = require('../../../tests/BaseClass/csvReader');

const csvPath = path.resolve(__dirname, '../../../test-data/railways/group_booking_data.csv');

When('the user opens IRCTC eCatering from Order Food', async function () {
  this.orderFoodActions = new OrderFoodActions(this.page);
  await this.orderFoodActions.openOrderFoodFromRailways();
});

When('the user searches for {string} and selects Biryani in Food', async function (query) {
  await this.orderFoodActions.searchAndSelectFood(query, 'biryani');
});

When('the user searches for {string} and selects Pizza in Food', async function (query) {
  await this.orderFoodActions.searchAndSelectFood(query, 'pizza');
});

When('the user enters dummy PNR {string} and clicks SUBMIT', async function (pnr) {
  await this.orderFoodActions.submitPnrOnListing(pnr);
});

Then('the invalid PNR error message {string} should be visible', async function (_expectedMessage) {
  await this.orderFoodActions.verifyInvalidPnrErrorVisible();
});

When('the user selects the first restaurant under Bhopal', async function () {
  await this.orderFoodActions.selectFirstBhopalRestaurant();
});

When('the user clicks ADD on the first food item', async function () {
  await this.orderFoodActions.addFirstItemAndVerifyPnrPrompt();
});

Then('the modal heading {string} should be displayed', async function (_expectedHeading) {
  // Verified inside addFirstItemAndVerifyPnrPrompt
});

Then(
  'the user validates Group Booking callback errors for all CSV datasets',
  { timeout: 120 * 1000 },
  async function (_dataTable) {
    const rows = readCsvFile(csvPath);
    for (let i = 0; i < rows.length; i++) {
      if (i > 0) {
        await this.orderFoodActions.navigateToECateringHome();
      }
      await this.orderFoodActions.submitGroupBookingAndVerifyError(rows[i]);
    }
  }
);

When(
  'the user navigates to Nagpur from Important Stations and opens the first restaurant',
  { timeout: 90 * 1000 },
  async function () {
    await this.orderFoodActions.orderViaNagpurStationAndVerifyPnrPrompt();
  }
);

Then('the modal heading {string} should be displayed after clicking ADD', async function (_expectedHeading) {
  // Verified inside orderViaNagpurStationAndVerifyPnrPrompt
});

When('the user clicks REGISTER NOW on the vendor registration banner', async function () {
  await this.orderFoodActions.openVendorSignupAndVerify();
});

Then('the vendor signup page should open with heading {string}', async function (_expectedHeading) {
  // Verified inside openVendorSignupAndVerify
});

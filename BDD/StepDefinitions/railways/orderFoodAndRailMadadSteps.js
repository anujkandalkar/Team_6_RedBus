const { Given, When, Then } = require('@cucumber/cucumber');
const { OrderFoodAndRailMadadActions } = require('../../../tests/PageAction/railways/OrderFoodAndRailMadadActions');
const testData = require('../../../test-data/railways/orderFoodAndRailMadadData.json');

When('the user opens Order Food from redRail', async function () {
  this.utilityActions = new OrderFoodAndRailMadadActions(this.page);
  this.targetPage = await this.utilityActions.openOrderFoodFromRedRail();
});

Then('the IRCTC eCatering hero UI and Travel Advisory banner should be visible', async function () {
  await this.utilityActions.verifyOrderFoodHeroUI(this.targetPage);
});

Given('the user opens the IRCTC eCatering home page', async function () {
  this.utilityActions = new OrderFoodAndRailMadadActions(this.page);
  this.targetPage = await this.utilityActions.navigateToECateringHome();
});

When('the user opens the food search modal and selects {string}', async function (itemName) {
  await this.utilityActions.searchTrendingFoodAndVerifyResults(this.targetPage, itemName);
});

Then('restaurant results for {string} should be displayed', async function (_itemName) {
  // Verified inside searchTrendingFoodAndVerifyResults
});

Then('the Group Booking, Popular Stations, and Vendor Registration sections should be visible', async function () {
  await this.utilityActions.verifyOrderFoodBelowTheFoldSections(this.targetPage);
});

When('the user opens Rail Madad from redRail', async function () {
  this.utilityActions = new OrderFoodAndRailMadadActions(this.page);
  this.targetPage = await this.utilityActions.openRailMadadFromRedRail();
});

Then('the Rail Madad helpline badge and default Train grievance heading should be visible', async function () {
  await this.utilityActions.verifyRailMadadHeaderAndTrainTab(this.targetPage);
});

Given('the user opens the Rail Madad home page', async function () {
  this.utilityActions = new OrderFoodAndRailMadadActions(this.page);
  this.targetPage = await this.utilityActions.navigateToRailMadadHome(testData.railMadad.homeUrl);
});

When('the user switches to the Station tab', async function () {
  await this.utilityActions.switchToStationTabAndVerifyForm(this.targetPage);
});

Then('the Station Grievance Detail heading and file upload control should be visible', async function () {
  // Verified inside switchToStationTabAndVerifyForm
});

When('the user opens Track Your Concern and submits reference number {string}', async function (referenceId) {
  await this.utilityActions.submitTrackYourConcernReference(this.targetPage, referenceId);
});

Then('the Rail Madad page should respond cleanly without crashing', async function () {
  // Verified inside submitTrackYourConcernReference
});

Then('the user can switch language to Hindi, return to English, and reset the Suggestions form', async function () {
  await this.utilityActions.toggleLanguageAndVerifySuggestionsReset(
    this.targetPage,
    testData.railMadad.sampleSuggestionText
  );
});

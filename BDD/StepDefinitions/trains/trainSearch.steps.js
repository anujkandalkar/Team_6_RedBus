const { Given, When, Then, setDefaultTimeout } = require('@cucumber/cucumber');
const { TrainSearchActions } = require('../../../tests/PageAction/trains/TrainSearchActions');

setDefaultTimeout(120 * 1000);

function getHomePage(world) {
  if (!world.trainSearchActions || world.trainSearchActions.page !== world.page) {
    world.trainSearchActions = new TrainSearchActions(world.page);
  }
  return world.trainSearchActions;
}

Given('the RedBus website {string} is open', async function (url) {
  await getHomePage(this).openWebsite(url);
});

When('the user navigates to the Trains booking section', async function () {
  await getHomePage(this).navigateToTrains();
});

When('the user enters {string} in the From station field', async function (fromCity) {
  this.lastFromCity = fromCity;
  await getHomePage(this).enterStation(fromCity, 'From');
});

When('the user enters {string} in the To station field', async function (toCity) {
  this.lastToCity = toCity;
  await getHomePage(this).enterStation(toCity, 'To');
});

When('the user selects the journey date {string}', async function (dateStr) {
  await getHomePage(this).selectJourneyDate(dateStr);
});

When('the user clicks on the Search button', async function () {
  await getHomePage(this).clickSearchTrains();
});

Then('available trains should be displayed for {string} to {string} on {string}', async function (fromCity, toCity, dateStr) {
  await getHomePage(this).verifySearchResultsAndCapture(fromCity, toCity, dateStr);
});

Then('the search should not proceed and an error message should appear', async function () {
  await getHomePage(this).verifySameStationErrorAndCapture();
});

When('I scroll down to the Exciting offers and discounts section', async function () {
  await getHomePage(this).scrollToOffersSection();
});

Then('the expired offer {string} valid till {string} should not be displayed', async function (offerCode, validTillText) {
  await getHomePage(this).verifyExpiredOfferNotDisplayed(offerCode, validTillText);
});

When('the user opens the Date of Journey calendar', async function () {
  await getHomePage(this).openJourneyCalendar();
});

When('the user selects a future date beyond 60 days from the calendar', async function () {
  await getHomePage(this).selectFutureDateBeyond60Days();
});

Then('dates beyond {int} days from today should be disabled before searching', async function (daysLimit) {
  await getHomePage(this).verifyBeyond60DaysDisabled(daysLimit);
});
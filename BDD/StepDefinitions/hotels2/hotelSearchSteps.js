const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');

Given('the user opens the RedBus homepage', async function () {
  await this.hotelAction.openRedBusHome();
});

When('the user opens the Hotels option', async function () {
  await this.hotelAction.openHotelsFromHome();
});

Then('the Hotels search page should be displayed', async function () {
  assert.match(this.base.page.url(), /\/hotels(?:\/|$)/i);
  await this.base.waitForVisible(this.hotelAction.hotelPO.locationSelector);
  await this.base.waitForVisible(this.hotelAction.hotelPO.searchHotelsButton);
});

Given('the user opens the Hotels search page', async function () {
  await this.hotelAction.openHotelsHome();
});

When(
  'the user searches hotels in {string} for {int} adults',
  async function (city, adults) {
    this.hotelSearchResult = await this.hotelAction.searchHotelsForCity(city, { adults });
  }
);

When(
  'the user searches hotels in {string} from {string} to {string} for {int} adults',
  async function (city, checkIn, checkOut, adults) {
    this.hotelSearchResult = await this.hotelAction.searchHotelsForCity(city, {
      checkIn,
      checkOut,
      adults,
    });
  }
);

Then(
  'hotel results with names and prices should be displayed for {string}',
  async function (city) {
    const result = this.hotelSearchResult || (await this.hotelAction.verifyHotelResults(city));
    assert.ok(result.cardCount > 0);
    assert.ok(result.hotelName);
    assert.match(result.cardText, /₹\s*[\d,]+/);
  }
);

When('the user selects check-in {string}', async function (checkIn) {
  await this.hotelAction.selectCheckInDate(checkIn);
});

Then(
  'selecting an earlier date {string} should restart check-in selection from {string}',
  async function (earlierDate, checkIn) {
    await this.hotelAction.verifyEarlierDateRestartsCheckIn(checkIn, earlierDate);
  }
);

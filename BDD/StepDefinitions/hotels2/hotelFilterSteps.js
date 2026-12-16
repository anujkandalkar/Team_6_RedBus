const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');

Given('the user has opened Pune hotel results', async function () {
  await this.hotelAction.openHotelResults('Pune');
});

When('the user selects hotel ratings 4 stars and above', async function () {
  this.hotelFilterResult = await this.hotelAction.selectStarRatings([4, 5]);
});

Then('only matching hotel results should be displayed', async function () {
  const result = await this.hotelAction.verifyStarRatingResults([4, 5]);
  assert.ok(result.propertyCount > 0);
  assert.ok(result.displayedHotels > 1);
});

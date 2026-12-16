const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');

Given('the user has searched hotels in {string}', async function (city) {
  this.hotelDetailSearchResult = await this.hotelAction.searchHotels(city);
});

When("the user opens the first hotel's details", async function () {
  const [hotelName] = await this.hotelAction.getHotelNames();
  assert.ok(hotelName, 'Expected a hotel result to select');
  this.selectedHotelDetails = await this.hotelAction.openHotelDetails(hotelName);
});

Then("the selected hotel's details page should be displayed", async function () {
  assert.ok(this.selectedHotelDetails.name);
  assert.match(this.selectedHotelDetails.address, /^Address:\s*\S/i);
  await this.base.waitForVisible(
    this.hotelAction.detailsPO.detailHeading(this.selectedHotelDetails.name)
  );
});

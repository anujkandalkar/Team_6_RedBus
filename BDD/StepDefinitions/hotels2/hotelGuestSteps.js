const assert = require('node:assert/strict');
const { Given, When, Then } = require('@cucumber/cucumber');

Given('the hotel guest selector is open', async function () {
  await this.hotelAction.openHotelsHome();
  await this.hotelAction.openGuestsDialog();
});

When('the user increases the room count to {int}', async function (rooms) {
  this.hotelGuestSelection = await this.hotelAction.setRoomCount(rooms);
});

Then('the selected room count should be {int}', function (rooms) {
  assert.equal(this.hotelGuestSelection.rooms, rooms);
});

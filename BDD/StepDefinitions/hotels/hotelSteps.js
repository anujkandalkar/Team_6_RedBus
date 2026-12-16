const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const XLSX = require('xlsx');
const { HotelsActions } = require('../../../tests/PageAction/hotels/HotelsActions');
const { HotelsPage } = require('../../../tests/PageObject/hotels/HotelsPage');
const hotelData = require('../../../test-data/hotels/hotelsData.json');

Given('the user navigates to the redBus Hotels page', async function () {
  this.hotelsActions = new HotelsActions(this.page);
  await this.hotelsActions.navigateToHotels();
});

When('the user searches hotels in {string}', async function (city) {
  await this.hotelsActions.selectLocation(city);
  await this.hotelsActions.searchHotels();
});

When('the user searches hotels for each location in the following table', { timeout: 120 * 1000 }, async function (table) {
  for (const row of table.hashes()) {
    await this.hotelsActions.navigateToHotels();
    await this.hotelsActions.selectLocation(row.City);
    await this.hotelsActions.searchHotels();
    await this.hotelsActions.verifyHotelSearchResults(row.ExpectedCity);
  }
});

Given('the hotel test data workbook is {string}', function (workbookPath) {
  const resolvedPath = path.resolve(process.cwd(), workbookPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Hotel test data workbook not found: ${resolvedPath}`);
  }

  const workbook = XLSX.readFile(resolvedPath);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  this.hotelExcelRows = firstSheet ? XLSX.utils.sheet_to_json(firstSheet) : [];
  if (!this.hotelExcelRows.length || !('City' in this.hotelExcelRows[0]) || !('ExpectedCity' in this.hotelExcelRows[0])) {
    throw new Error('The first worksheet must contain City and ExpectedCity column headers.');
  }
});

When('the user searches hotels for every location in the Excel workbook', { timeout: 300 * 1000 }, async function () {
  for (const row of this.hotelExcelRows) {
    await this.hotelsActions.navigateToHotels();
    await this.hotelsActions.selectLocation(row.City);
    await this.hotelsActions.searchHotels();
    await this.hotelsActions.verifyHotelSearchResults(row.ExpectedCity);
  }
});

Then('the hotel search URL should contain city {string}', async function (city) {
  await this.hotelsActions.verifyHotelSearchResults(city);
});

When('the user selects a check-in date and check-out date', async function () {
  await this.hotelsActions.selectCheckInAndCheckOut(
    hotelData.dates.checkInOffset,
    hotelData.dates.stayLength
  );
});

When('the user changes the room and adult options', async function () {
  await this.hotelsActions.changeRoomsAndAdults(
    hotelData.guests.rooms,
    hotelData.guests.adults
  );
});

Then('the Hotels page feature sections should be visible', async function () {
  await this.hotelsActions.verifyFeatureSections();
});

Then('the hotel location should show {string}', async function (city) {
  await expect(this.hotelsActions.hotelsPage.locationButton).toContainText(city);
});

Then('the future date range should be selected', async function () {
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + hotelData.dates.checkInOffset);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + hotelData.dates.stayLength);
  const format = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  await expect(this.hotelsActions.hotelsPage.checkInButton).toContainText(format(checkIn));
  await expect(this.hotelsActions.hotelsPage.checkOutButton).toContainText(format(checkOut));
});

Then('the room and adult counts should increase', async function () {
  const dialog = this.page.getByRole('dialog');
  const roomsRow = dialog.getByText('Rooms', { exact: true }).locator('xpath=../..');
  const adultsRow = dialog.getByText('Adults', { exact: true }).locator('xpath=../..');
  await expect(roomsRow.locator('span').last()).toHaveText('2');
  await expect(adultsRow.locator('span').last()).toHaveText('3');
});

When('the user enters unknown hotel location {string}', async function (city) {
  const hotels = new HotelsPage(this.page);
  await hotels.clickLocator(hotels.locationButton);
  await hotels.fillLocator(hotels.locationInput, city);
});

Then('no matching hotel location option should be displayed', async function () {
  await expect(this.page.getByRole('option', { name: 'NoSuchHotelCity999', exact: true })).toHaveCount(0);
});

When('the user opens the hotel check-in calendar', async function () {
  await this.page.getByRole('button', { name: /^Check in:/ }).click();
});

Then('yesterday should be unavailable', async function () {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const label = yesterday.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
  const unavailableDay = this.page.getByRole('dialog').getByRole('button', {
    name: new RegExp(`^${label}, unavailable$`),
  });
  await expect(unavailableDay).toBeDisabled();
});

When('the user opens the hotel guest selector', async function () {
  await this.page.getByRole('button', { name: /^Guests:/ }).click();
});

Then('the room count cannot go below one', async function () {
  const dialog = this.page.getByRole('dialog');
  const roomsRow = dialog.getByText('Rooms', { exact: true }).locator('xpath=../..');
  await expect(roomsRow.locator('span').last()).toHaveText('1');
  await expect(roomsRow.getByRole('button').first()).toHaveClass(/disabled/);
});

Then('the adult count cannot go below one', async function () {
  const dialog = this.page.getByRole('dialog');
  const adultsRow = dialog.getByText('Adults', { exact: true }).locator('xpath=../..');
  await adultsRow.getByRole('button').first().click();
  await expect(adultsRow.locator('span').last()).toHaveText('1');
  await expect(adultsRow.getByRole('button').first()).toHaveClass(/disabled/);
});

When('the user tries to select the same hotel check-in and check-out day', async function () {
  await this.page.getByRole('button', { name: /^Check in:/ }).click();
  const sameDay = new Date();
  sameDay.setDate(sameDay.getDate() + 3);
  const label = sameDay.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
  const calendar = this.page.getByRole('dialog');
  const dayButton = calendar.getByRole('button', { name: new RegExp(`^${label}`) });
  await dayButton.click();
  await dayButton.click();
});

Then('the zero-night stay should not complete', async function () {
  await expect(this.page.getByRole('dialog')).toContainText('Select Check out date');
});

Then('the main Hotels heading should be visible', async function () {
  await expect(this.page.getByRole('heading', { name: 'Pocket friendly, Verified stays', exact: true })).toBeVisible();
});

Then('the Hotels search form controls should be visible', async function () {
  await this.hotelsActions.verifyFeatureSections();
});

Then('the Flash Deals section and hotel cards should be visible', async function () {
  await expect(this.page.getByRole('region', { name: 'Flash Deals', exact: true })).toBeVisible();
  expect(await this.page.getByRole('button', { name: /per night/ }).count()).toBeGreaterThan(0);
});

Then('the Budget Collection and Value Stays sections should be visible', async function () {
  await expect(this.page.getByRole('heading', { name: 'The Budget Collection', exact: true })).toBeVisible();
  await expect(this.page.getByRole('button', { name: /^Under / })).toHaveCount(3);
  await expect(this.page.getByRole('heading', { name: 'Value Stays', exact: true })).toBeVisible();
  await expect(this.page.getByRole('button', { name: /^(Hotels|Hostels|Homestays) -/ })).toHaveCount(3);
});

Then('the hotel brands and exclusive offers should be visible', async function () {
  await expect(this.page.getByRole('heading', { name: 'Top Hotel Brands', exact: true })).toBeVisible();
  for (const brand of ['OYO', 'Fab Hotels', 'Treebo', 'Bloom Rooms', 'goStops', 'The Hosteller']) {
    await expect(this.page.getByRole('button', { name: new RegExp(`^${brand} -`) })).toHaveCount(1);
  }
  await expect(this.page.getByRole('region', { name: 'Only on redBus', exact: true }).getByRole('link')).toHaveCount(3);
});

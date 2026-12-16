const { test, expect } = require('@playwright/test');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');
const { HotelsPage } = require('../../PageObject/hotels/HotelsPage');

test.describe('Hotels - Positive scenarios', () => {
  test('TC_18_01 - Hotels landing page opens', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await actions.verifyFeatureSections();
  });

  test('TC_18_02 - Select Mumbai from location suggestions', async ({ page }) => {
    const actions = new HotelsActions(page);
    const hotels = new HotelsPage(page);
    await actions.navigateToHotels();
    await actions.selectLocation('Mumbai');
    await expect(hotels.locationButton).toContainText('Mumbai');
  });

  test('TC_18_03 - Select a future date range', async ({ page }) => {
    const actions = new HotelsActions(page);
    const hotels = new HotelsPage(page);
    await actions.navigateToHotels();
    await actions.selectCheckInAndCheckOut(3, 1);

    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 3);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 1);
    await expect(hotels.checkInButton).toContainText(checkIn.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
    await expect(hotels.checkOutButton).toContainText(checkOut.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  });

  test('TC_18_04 - Increase room and adult counts', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await actions.changeRoomsAndAdults(2, 3);
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Rooms', { exact: true }).locator('xpath=../..').locator('span').last()).toHaveText('2');
    await expect(dialog.getByText('Adults', { exact: true }).locator('xpath=../..').locator('span').last()).toHaveText('3');
  });

  test('TC_18_05 - Search hotels in Mumbai', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await actions.selectLocation('Mumbai');
    await actions.searchHotels();
    await actions.verifyHotelSearchResults('Mumbai');
  });
});
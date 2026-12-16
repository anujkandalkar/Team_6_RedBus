const { test, expect } = require('@playwright/test');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');
const { HotelsPage } = require('../../PageObject/hotels/HotelsPage');

const dateLabel = date => date.toLocaleDateString('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
});

test.describe('Hotels - Negative scenarios', () => {
  test('TC_19_01 - Unknown location has no matching city option', async ({ page }) => {
    const actions = new HotelsActions(page);
    const hotels = new HotelsPage(page);
    await actions.navigateToHotels();
    await hotels.clickLocator(hotels.locationButton);
    await hotels.fillLocator(hotels.locationInput, 'NoSuchHotelCity999');
    await expect(page.getByRole('option', { name: 'NoSuchHotelCity999', exact: true })).toHaveCount(0);
  });

  test('TC_19_02 - Past dates are unavailable', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await page.getByRole('button', { name: /^Check in:/ }).click();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const unavailableDay = page.getByRole('dialog').getByRole('button', {
      name: new RegExp(`^${dateLabel(yesterday)}, unavailable$`),
    });
    await expect(unavailableDay).toBeDisabled();
  });

  test('TC_19_03 - Room count cannot go below one', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await page.getByRole('button', { name: /^Guests:/ }).click();
    const dialog = page.getByRole('dialog');
    const roomsRow = dialog.getByText('Rooms', { exact: true }).locator('xpath=../..');
    await expect(roomsRow.locator('span').last()).toHaveText('1');
    await expect(roomsRow.getByRole('button').first()).toHaveClass(/disabled/);
  });

  test('TC_19_04 - Adult count cannot go below one', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await page.getByRole('button', { name: /^Guests:/ }).click();
    const dialog = page.getByRole('dialog');
    const adultsRow = dialog.getByText('Adults', { exact: true }).locator('xpath=../..');
    await adultsRow.getByRole('button').first().click();
    await expect(adultsRow.locator('span').last()).toHaveText('1');
    await expect(adultsRow.getByRole('button').first()).toHaveClass(/disabled/);
  });

  test('TC_19_05 - Same-day range does not complete a zero-night stay', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await page.getByRole('button', { name: /^Check in:/ }).click();
    const sameDay = new Date();
    sameDay.setDate(sameDay.getDate() + 3);
    const calendar = page.getByRole('dialog');
    const sameDayButton = () => calendar.getByRole('button', { name: new RegExp(`^${dateLabel(sameDay)}`) });
    await sameDayButton().click();
    await expect(calendar).toContainText('Select Check out date');
    await sameDayButton().click();
    await expect(calendar).toContainText('Select Check out date');
  });
});
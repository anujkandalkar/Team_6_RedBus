const { test, expect } = require('@playwright/test');
const { HotelsPage } = require('../../PageObject/hotels/HotelsPage');

test('TC_15 - Change room and adult options in the guest selector', async ({ page }) => {
  const hotels = new HotelsPage(page);
  await hotels.navigate('https://www.redbus.in/hotels');
  await hotels.clickLocator(hotels.guestsButton);

  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Select no. of rooms & guests');
  const roomsRow = dialog.getByText('Rooms', { exact: true }).locator('xpath=../..');
  const adultsRow = dialog.getByText('Adults', { exact: true }).locator('xpath=../..');
  const roomCount = roomsRow.locator('span').last();
  const adultCount = adultsRow.locator('span').last();

  await roomsRow.getByRole('button').nth(1).click();
  await expect(roomCount).toHaveText('2');
  await roomsRow.getByRole('button').nth(0).click();
  await expect(roomCount).toHaveText('1');

  await adultsRow.getByRole('button').nth(1).click();
  await expect(adultCount).toHaveText('3');
  await adultsRow.getByRole('button').nth(0).click();
  await expect(adultCount).toHaveText('2');
  await expect(dialog.getByRole('button', { name: /Add/ })).toBeEnabled();
});

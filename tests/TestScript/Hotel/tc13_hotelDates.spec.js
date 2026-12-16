const { test, expect } = require('@playwright/test');
const { HotelsPage } = require('../../PageObject/hotels/HotelsPage');

test('TC_13 - Select check-in and check-out dates', async ({ page }) => {
  const hotels = new HotelsPage(page);
  await hotels.navigate('https://www.redbus.in/hotels');

  const checkInDate = new Date();
  checkInDate.setDate(checkInDate.getDate() + 3);
  const checkOutDate = new Date(checkInDate);
  checkOutDate.setDate(checkOutDate.getDate() + 1);
  const dateLabel = date => date.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  await hotels.clickLocator(hotels.checkInButton);
  const calendar = page.getByRole('dialog');
  await expect(calendar).toBeVisible();
  await calendar.getByRole('button', { name: new RegExp(`^${dateLabel(checkInDate)}`) }).click();
  await expect(calendar).toContainText('Select Check out date');
  await calendar.getByRole('button', { name: new RegExp(`^${dateLabel(checkOutDate)}`) }).click();
  await expect(hotels.checkInButton).toContainText(checkInDate.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short',
  }));
  await expect(hotels.checkOutButton).toContainText(checkOutDate.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short',
  }));
});

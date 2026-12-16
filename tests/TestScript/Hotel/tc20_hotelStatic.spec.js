const { test, expect } = require('@playwright/test');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');

test.describe('Hotels - Static UI scenarios', () => {
  test('TC_20_01 - Main Hotels heading is visible', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await expect(page.getByRole('heading', { name: 'Pocket friendly, Verified stays', exact: true })).toBeVisible();
  });

  test('TC_20_02 - Search form controls are visible', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await actions.verifyFeatureSections();
  });

  test('TC_20_03 - Flash Deals cards are displayed', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await expect(page.getByRole('region', { name: 'Flash Deals', exact: true })).toBeVisible();
    expect(await page.getByRole('button', { name: /per night/ }).count()).toBeGreaterThan(0);
  });

  test('TC_20_04 - Budget Collection and Value Stays are displayed', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await expect(page.getByRole('heading', { name: 'The Budget Collection', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Under / })).toHaveCount(3);
    await expect(page.getByRole('heading', { name: 'Value Stays', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^(Hotels|Hostels|Homestays) -/ })).toHaveCount(3);
  });

  test('TC_20_05 - Hotel brands and exclusive offers are displayed', async ({ page }) => {
    const actions = new HotelsActions(page);
    await actions.navigateToHotels();
    await expect(page.getByRole('heading', { name: 'Top Hotel Brands', exact: true })).toBeVisible();
    for (const brand of ['OYO', 'Fab Hotels', 'Treebo', 'Bloom Rooms', 'goStops', 'The Hosteller']) {
      await expect(page.getByRole('button', { name: new RegExp(`^${brand} -`) })).toHaveCount(1);
    }
    await expect(page.getByRole('region', { name: 'Only on redBus', exact: true }).getByRole('link')).toHaveCount(3);
  });
});
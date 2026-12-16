const { test, expect } = require('@playwright/test');
const { HotelsActions } = require('../../PageAction/hotels/HotelsActions');

test('TC_12 - Search hotels in Mumbai', async ({ page }) => {
  const hotels = new HotelsActions(page);
  await hotels.navigateToHotels();
  await expect(hotels.hotelsPage.locationButton).toBeVisible();
  await hotels.selectLocation('Mumbai');
  await expect(hotels.hotelsPage.locationButton).toContainText('Mumbai');
  await hotels.searchHotels();

  await expect(page).toHaveURL(/\/hotels\/search\?/);
  await expect.poll(() => new URL(page.url()).searchParams.get('city')).toBe('Mumbai');
});
